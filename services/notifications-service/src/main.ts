import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import 'reflect-metadata';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const rawCors = process.env.CORS_ORIGINS || 'http://localhost:3100,http://127.0.0.1:3100';
  const corsOrigin =
    rawCors.trim() === '*'
      ? true
      : rawCors
          .split(',')
          .map((o) => o.trim())
          .filter(Boolean);

  app.enableCors({
    origin: corsOrigin,
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = Number(process.env.PORT || 3003);
  await app.listen(port);
  console.log(`[notifications-service] HTTP + WebSockets listening on http://localhost:${port}`);
}

bootstrap();
