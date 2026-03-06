import { Controller, Get, Post, Request, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LocalAuthGuard } from './local-auth.guard';
import { JwtAuthGuard } from './jwt-auth.guard';
import { InternalServiceKeyGuard } from './internal-service-key.guard';

@Controller('internal/auth')
@UseGuards(InternalServiceKeyGuard)
export class InternalAuthController {
  constructor(private readonly authService: AuthService) {}

  @UseGuards(LocalAuthGuard)
  @Post('login')
  async login(@Request() req: { user: { userId: number; username: string } }) {
    return this.authService.login(req.user);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Request() req: { user: { userId: number; username: string } }) {
    return this.authService.getProfile(req.user.userId);
  }
}
