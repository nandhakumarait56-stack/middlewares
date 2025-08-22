import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { join } from 'path';
import * as express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { JwtService } from '@nestjs/jwt';
import { AuthMiddleware } from './auth/auth.middleware';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Static uploads
  app.use('/uploads', express.static(join(__dirname, '..', 'uploads')));

  // Security & logging
  app.use(helmet());
  app.use(morgan('dev'));

  // Get JwtService
  const jwtService = app.get(JwtService);

  // Apply AuthMiddleware only on protected routes
  app.use((req, res, next) => {
    const openRoutes = ['/users/register', '/auth/login'];  
    if (openRoutes.includes(req.path)) return next();

    return new AuthMiddleware(jwtService).use(req, res, next);
  });

  await app.listen(3000);
  console.log('Server running on http://localhost:3000');
}
bootstrap();
