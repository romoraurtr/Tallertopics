import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { GqlContextType } from '@nestjs/graphql';
import { Observable, map } from 'rxjs';

/**
 * Estructura estándar de respuesta para todos los endpoints REST de la API.
 *
 * @template T Tipo de dato contenido en la propiedad `data`.
 */
export interface ApiSuccessResponse<T> {
  success: boolean;
  timestamp: string;
  path: string;
  data: T;
}

/**
 * Interceptor AOP que normaliza todas las respuestas exitosas de la API REST
 * en un sobre uniforme (`{ success, timestamp, path, data }`), manteniendo
 * intactas las respuestas de GraphQL y archivos estáticos.
 *
 * @template T Tipo genérico del cuerpo de la respuesta.
 */
@Injectable()
export class TransformResponseInterceptor<T>
  implements NestInterceptor<T, ApiSuccessResponse<T> | T>
{
  /**
   * Envuelve el resultado del controlador en un formato consistente cuando
   * la petición corresponde a un endpoint REST bajo `/api`.
   *
   * @param {ExecutionContext} context Contexto de ejecución de la solicitud.
   * @param {CallHandler<T>} next Siguiente manejador en la cadena de ejecución.
   * @returns {Observable<ApiSuccessResponse<T> | T>} Respuesta transformada o sin cambios.
   */
  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiSuccessResponse<T> | T> {
    if (context.getType<GqlContextType>() !== 'http') {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest<{ originalUrl?: string; url?: string }>();
    const path = request?.originalUrl || request?.url || '/';

    if (!path.startsWith('/api')) {
      return next.handle();
    }

    return next.handle().pipe(
      map((data) => ({
        success: true,
        timestamp: new Date().toISOString(),
        path,
        data,
      })),
    );
  }
}
