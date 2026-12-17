import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { GqlContextType, GqlExecutionContext } from '@nestjs/graphql';
import { randomUUID } from 'crypto';
import { Observable, tap } from 'rxjs';
import { environment } from '../../config/environment';
import { AppLoggerService } from '../logger/app-logger.service';

/**
 * Aspecto (Around Advice) implementado como Interceptor de NestJS para auditar
 * peticiones REST y GraphQL, medir latencia y detectar cuellos de botella (bottlenecks).
 *
 * - **Join-point:** ejecución de cualquier handler REST o resolver GraphQL.
 * - **Advice:** registro previo (Before) y posterior (After / After-Throwing) con tiempo en ms.
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  /**
   * Crea una instancia del interceptor de logging y rendimiento.
   *
   * @param {AppLoggerService} logger Servicio de logging estructurado del servidor.
   */
  constructor(private readonly logger: AppLoggerService) {}

  /**
   * Intercepta la ejecución del controlador o resolver objetivo para registrar
   * entrada, salida, duración en milisegundos y alertas de cuello de botella.
   *
   * @param {ExecutionContext} context Contexto de ejecución actual (HTTP o GraphQL).
   * @param {CallHandler} next Manejador que invoca al siguiente paso del pipeline.
   * @returns {Observable<unknown>} Flujo reactivo con el resultado de la operación.
   */
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const startTime = performance.now();
    const requestId = randomUUID();
    const contextType = context.getType<GqlContextType>();

    const meta = this.extractRequestMetadata(context, contextType, requestId);
    this.logger.log(`Incoming ${meta.protocol} request`, 'LoggingInterceptor', meta);

    return next.handle().pipe(
      tap({
        next: () => {
          const durationMs = Number((performance.now() - startTime).toFixed(2));
          const isBottleneck = durationMs >= environment.slowRequestThresholdMs;

          if (isBottleneck) {
            this.logger.warn(
              `Slow ${meta.protocol} request detected (potential bottleneck)`,
              'LoggingInterceptor',
              {
                ...meta,
                durationMs,
                thresholdMs: environment.slowRequestThresholdMs,
                outcome: 'SLOW_SUCCESS',
              },
            );
            return;
          }

          this.logger.log(`Completed ${meta.protocol} request`, 'LoggingInterceptor', {
            ...meta,
            durationMs,
            outcome: 'SUCCESS',
          });
        },
        error: (err: unknown) => {
          const durationMs = Number((performance.now() - startTime).toFixed(2));
          const errorMessage = err instanceof Error ? err.message : 'Unknown error';
          this.logger.warn(`Failed ${meta.protocol} request`, 'LoggingInterceptor', {
            ...meta,
            durationMs,
            outcome: 'ERROR',
            errorMessage,
          });
        },
      }),
    );
  }

  /**
   * Extrae metadatos seguros de la petición dependiendo de si es HTTP o GraphQL.
   *
   * @param {ExecutionContext} context Contexto de ejecución de NestJS.
   * @param {GqlContextType} contextType Tipo de transporte detectado.
   * @param {string} requestId Identificador único de trazabilidad para la petición.
   * @returns {Record<string, unknown>} Metadatos estructurados de la solicitud.
   */
  private extractRequestMetadata(
    context: ExecutionContext,
    contextType: GqlContextType,
    requestId: string,
  ): Record<string, unknown> {
    if (contextType === 'graphql') {
      const gqlContext = GqlExecutionContext.create(context);
      const info = gqlContext.getInfo();
      return {
        requestId,
        protocol: 'GRAPHQL',
        operationType: info?.operation?.operation || 'unknown',
        fieldName: info?.fieldName || context.getHandler().name,
        resolver: context.getClass().name,
      };
    }

    const httpContext = context.switchToHttp();
    const request = httpContext.getRequest<{
      method?: string;
      originalUrl?: string;
      url?: string;
    }>();
    return {
      requestId,
      protocol: 'HTTP',
      method: request?.method || 'UNKNOWN',
      path: request?.originalUrl || request?.url || '/',
      controller: context.getClass().name,
      handler: context.getHandler().name,
    };
  }
}
