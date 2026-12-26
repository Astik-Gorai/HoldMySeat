import { HttpException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Users } from './models/users.enity';
import { UserRegisterDto } from './models/user-register.dto';
import { UserLogsInDto } from './models/user-login.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { UsersSession } from './models/user-session.entity';
import { AccessTokenPayload } from './models/constants';
@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(Users) private readonly userRepo: Repository<Users>,
    @InjectRepository(UsersSession)
    private readonly usersSessionRepo: Repository<UsersSession>,
    private readonly dataSource: DataSource,
    private readonly jwtService: JwtService,
  ) {}

  private async getAccessToken(payload: AccessTokenPayload): Promise<string> {
    const accessToken = await this.jwtService.signAsync(payload, {
      expiresIn: '10m',
    });
    return accessToken;
  }
  private async getRefreshToken(sessionId: string): Promise<string> {
    const newToken = await this.jwtService.signAsync(
      {
        sessionId: sessionId,
      },
      {
        expiresIn: '7d',
      },
    );
    return newToken;
  }

  async getAllUsers() {
    return await this.userRepo.find();
  }

  async registerUser(userData: UserRegisterDto) {
    console.log('Received User Data: ', userData);
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const existingUser = await this.userRepo.findOne({
        where: { email: userData.email },
      });
      console.log('Existing User: ' + existingUser);
      if (existingUser)
        throw new HttpException(
          'An email id with this already exixting in our database',
          409,
        );

      const user = await queryRunner.manager.create(Users, {
        first_name: userData.firstName,
        last_name: userData.lastName,
        password: hashedPassword,
        email: userData.email,
      });
      const savedUser = await queryRunner.manager.save(user);
      const payload = { email: userData.email, user_id: savedUser.user_id };
      const access_token = await this.getAccessToken(payload);

      // Save the session Hash
      const usersSession = await queryRunner.manager.create(UsersSession, {
        user_id: savedUser.user_id,
      });

      const savedSession = await queryRunner.manager.save(usersSession);
      const refresh_token = await this.getRefreshToken(savedSession.session_id);
      // savedSession.refresh_token_hash = await bcrypt.hash(refresh_token, 10);
      savedSession.refresh_hash = refresh_token;
      await queryRunner.manager.save(savedSession);
        await queryRunner.commitTransaction();

      return {
        message:
          'You have suceesfully Signed up, Please login using these credentials',
        access_token,
        refresh_token,
      };


    } catch (err) {
      if (err instanceof HttpException) return err;
      // since we have errors, roll back the changes we made
      await queryRunner.rollbackTransaction();
      throw new Error('Registration failed' + err.message);
    } finally {
      // you need to release a manually instantiated query runner
      await queryRunner.release();
    }
  }

  async createNewRefreshToken(refreshToken: string) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      // Will verify using redis stored session then generate a new refresh token and access token
        
      const payload = await this.jwtService.verifyAsync(refreshToken);
      console.log('Payload in Refresh Token: ' + JSON.stringify(payload));
      const userSession = await queryRunner.manager.findOne(UsersSession, {
        where: {
          session_id: payload.sessionId,
        },
      });
      // Match the refresh token with the stored hash
      if (!userSession) {
        throw new HttpException('Invalid token', 401);
      } else if (userSession.refresh_hash !== refreshToken) {
        console.log('Refresh token mismatch');
        await queryRunner.manager.delete(UsersSession, { session_id: payload.sessionId });
        throw new HttpException('Threft Detected', 401);
      }
      // Create a new refresh token and update the session
      const newRefreshToken = await this.getRefreshToken(payload.sessionId);
      await queryRunner.manager.update(
        UsersSession,
        { session_id: payload.sessionId },
        { refresh_hash: newRefreshToken },
      );
        await queryRunner.commitTransaction();

      return { refresh_token: newRefreshToken };
    } catch (err) {
        await queryRunner.rollbackTransaction();
      throw new HttpException('Invalid token', 401);
    } finally {
      await queryRunner.release();
    }
  }

  async loginUser(loginData: UserLogsInDto) {
    console.log('Data received for login: ' + loginData);
    console.log(loginData.email);
    console.log(loginData.password);
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const user = await queryRunner.manager.findOne(Users, {
        where: {
          email: loginData.email,
        },
      });
      console.log('User' + user);
      if (!user) {
        throw new HttpException('User Not Found', 404);
      }
      const actualPassword = user.password;
      const isMatch = await bcrypt.compare(loginData.password, actualPassword);
      if (!isMatch) {
        throw new HttpException('Wrong email or Password', 401);
      }
      const payload = { email: user.email };
      const access_token = await this.jwtService.signAsync(payload);

      const usersSession = await queryRunner.manager.create(UsersSession, {
        user_id: user.user_id,
        // refresh_hash: refresh_token
      });
      const savedSession = await queryRunner.manager.save(usersSession);
      const refresh_token = await this.getRefreshToken(savedSession.session_id);
      savedSession.refresh_hash = refresh_token;
      await queryRunner.manager.save(savedSession);
      await queryRunner.commitTransaction();
      return {
        message: 'You have successfuly loggedin',
        access_token,
        refresh_token,
      };
    } catch (err) {
      if (err instanceof HttpException) throw err;
      await queryRunner.rollbackTransaction();
      throw new Error('Something went wrong, Please try again: ' + err.message);
    } finally {
      await queryRunner.release();
    }
  }

  async getProfileData(email: string) {
    console.log(email);
    try {
      const user = await this.userRepo.findOne({
        where: {
          email: email,
        },
      });
      if (!user) {
        throw new HttpException('User not found!', 404);
      }
      return {
        name: user.first_name + ' ' + user.last_name,
        email: user.email,
        isPartner: user.isPartner,
      };
    } catch (err) {
      if (err instanceof HttpException) return err;
      throw new Error('Something went wrong ' + err.message);
    }
  }
}
