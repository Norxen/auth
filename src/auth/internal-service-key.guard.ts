import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class InternalServiceKeyGuard implements CanActivate {
  constructor(private readonly cfg: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const expectedKey = this.cfg.get<string>('INTERNAL_SERVICE_KEY');
    if (!expectedKey) {
      throw new InternalServerErrorException('INTERNAL_SERVICE_KEY is not configured');
    }

    const request = context.switchToHttp().getRequest<{ headers: Record<string, string | string[] | undefined> }>();
    const provided = request.headers['x-internal-service-key'];
    const providedKey = Array.isArray(provided) ? provided[0] : provided;

    if (!providedKey || providedKey !== expectedKey) {
      throw new ForbiddenException('Forbidden');
    }

    return true;
  }
}