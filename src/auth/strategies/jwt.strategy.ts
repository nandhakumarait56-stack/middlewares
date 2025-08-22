import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { jwtConstants } from '../constants';

export interface JwtPayload {
  sub: string;
  username: string;
  roles: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: jwtConstants.secret || 'secretKey',
    });
  }

  async validate(payload: JwtPayload) {
    if (!payload || !payload.sub || !payload.username || !payload.roles) {
      throw new UnauthorizedException('Invalid token');
    }

    return { userId: payload.sub, username: payload.username, roles: payload.roles };
  }
}
