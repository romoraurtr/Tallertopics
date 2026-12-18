import { Global, Module, ValidationPipe } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { AllExceptionsFilter } from './filters/all-exceptions.filter';
import { GqlThrottlerGuard } from './guards/gql-throttler.guard';
import { LoggingInterceptor } from './interceptors/logging.interceptor';
import { TransformResponseInterceptor } from './interceptors/transform-response.interceptor';
import { AppLoggerService } from './logger/app-logger.service';
import { SanitizeInputPipe } from './pipes/sanitize-input.pipe';

/**
 * Módulo global de Programación Orientada a Aspectos (AOP).
 * Teje (Weaving) todos los aspectos transversales sobre el ciclo de vida de las peticiones
 * REST y GraphQL sin contaminar la lógica de negocio del dominio:
 * - Guard: limitación de tasa (`GqlThrottlerGuard`).
 * - Interceptors (Around Advice): auditoría, detección de cuellos de botella y formato de respuesta.
 * - Pipes (Before Advice): sanitización y validación de entradas.
 * - Filter (After-Throwing Advice): manejo centralizado de excepciones.
 */
@Global()
@Module({
  providers: [
    AppLoggerService,
    {
      provide: APP_GUARD,
      useClass: GqlThrottlerGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformResponseInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    {
      provide: APP_PIPE,
      useClass: SanitizeInputPipe,
    },
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
          enableImplicitConversion: true,
        },
      }),
    },
  ],
  exports: [AppLoggerService],
})
export class AopModule {}
