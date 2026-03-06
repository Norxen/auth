import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(
    username: string,
    pass: string,
  ): Promise<{ userId: number; username: string } | null> {
    const user = await this.usersService.findOneByUsername(username);
    if (!user) {
      return null;
    }

    const isValid = await bcrypt.compare(pass, user.passwordHash);
    if (!isValid) {
      return null;
    }

    return { userId: user.id, username: user.username };
  }

  async login(user: { userId: number; username: string }) {
    const payload = { sub: user.userId, username: user.username };
    return { access_token: this.jwtService.sign(payload) };
  }

  async getProfile(userId: number) {
    const user = await this.usersService.findOneById(userId);
    if (!user) {
      throw new UnauthorizedException();
    }

    return {
      userId: user.id,
      username: user.username,
      profile: user.profile
        ? {
            firstName: user.profile.firstName,
            lastName: user.profile.lastName,
            bio: user.profile.bio,
            avatarUrl: user.profile.avatarUrl,
          }
        : null,
    };
  }
}