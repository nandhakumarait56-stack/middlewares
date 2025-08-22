import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(private readonly jwtService: JwtService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    try {
      const authHeader = req.headers['authorization'];
      if (!authHeader) throw new UnauthorizedException('No token provided');

      const token = authHeader.split(' ')[1];
      if (!token) throw new UnauthorizedException('Invalid token format');

      const decoded = await this.jwtService.verifyAsync(token);
      req['user'] = decoded;
      next();
    } catch (err) {
      throw new UnauthorizedException('Unauthorized');
    }
  }
}
