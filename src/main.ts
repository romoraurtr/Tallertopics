import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { AppLoggerService } from './aop/logger/app-logger.service';
import { SecurityHeadersMiddleware } from './aop/middleware/security-headers.middleware';
import { AppModule } from './app.module';
import { environment } from './config/environment';
import { setupSwagger } from './docs/swagger';

/**
 * Punto de entrada principal del servidor NestJS.
 * Configura el logger estructurado, archivos estáticos de la interfaz web (`public/`),
 * política CORS estricta, documentación Swagger (`/api-docs`) y escucha en red local.
 *
 * @returns {Promise<void>} Promesa que resuelve cuando el servidor está activo.
 */
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
  });

  const appLogger = app.get(AppLoggerService);
  app.useLogger(appLogger);

  app.enableCors({
    origin: environment.corsOrigins,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept'],
    credentials: false,
  });

  const securityHeaders = new SecurityHeadersMiddleware();
  app.use((req, res, next) => securityHeaders.use(req, res, next));

  app.useStaticAssets(join(process.cwd(), 'public'));
  setupSwagger(app);

  await app.listen(environment.port, environment.host);

  const bootstrapLogger = new Logger('Bootstrap');
  bootstrapLogger.log(
    `Servidor activo en http://${environment.host}:${environment.port} | Swagger: /api-docs | GraphQL: /graphql`,
  );
}

bootstrap();
