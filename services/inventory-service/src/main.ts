import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import 'reflect-metadata';
import { AppModule } from './app.module';

let cachedExpressApp: unknown = null;

export async function createNestApp() {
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

  return app;
}

async function bootstrap() {
  const app = await createNestApp();
  const port = Number(process.env.PORT || 3004);
  await app.listen(port);
  console.log(`[inventory-service] listening on http://localhost:${port}`);
}

if (require.main === module) {
  bootstrap();
}

export default async function handler(req: unknown, res: unknown) {
  if (!cachedExpressApp) {
    const app = await createNestApp();
    await app.init();
    cachedExpressApp = app.getHttpAdapter().getInstance();
  }
  return (cachedExpressApp as (req: unknown, res: unknown) => unknown)(req, res);
}
