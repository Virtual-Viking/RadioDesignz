import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  handleRequest<TUser = any>(err: any, user: TUser, info: any, context: ExecutionContext): TUser {
    if (err || !user) {
      throw new UnauthorizedException(
        info?.message === 'jwt expired'
          ? 'Access token has expired'
          : 'Authentication required',
      );
    }
    return user;
  }
}
