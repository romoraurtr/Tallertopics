import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { GqlContextType } from '@nestjs/graphql';
import { Response, Request } from 'express';
import { AppLoggerService } from '../logger/app-logger.service';

/**
 * Filtro global AOP de excepciones para las capas REST y GraphQL.
 * Registra el detalle interno del error en el servidor mediante `AppLoggerService`
 * y devuelve al cliente una respuesta segura sin exponer trazas ni detalles sensibles.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  /**
   * Crea una instancia del filtro global de excepciones.
   *
   * @param {AppLoggerService} logger Servicio de logging estructurado.
   */
  constructor(private readonly logger: AppLoggerService) {}

  /**
   * Captura cualquier excepción no controlada durante el procesamiento de una solicitud.
   *
   * @param {unknown} exception Excepción lanzada por un controlador, servicio, pipe o resolver.
   * @param {ArgumentsHost} host Abstracción de argumentos de ejecución (HTTP o GraphQL).
   * @returns {unknown} Respuesta HTTP formateada o excepción relanzada para Apollo GraphQL.
   */
  catch(exception: unknown, host: ArgumentsHost): unknown {
    const contextType = host.getType<GqlContextType>();
    const isHttpException = exception instanceof HttpException;
    const status = isHttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    const clientMessage = this.extractClientMessage(exception, isHttpException);
    const stack = exception instanceof Error ? exception.stack : undefined;

    if (contextType === 'graphql') {
      this.logger.error(
        `GraphQL exception: ${Array.isArray(clientMessage) ? clientMessage.join('; ') : clientMessage}`,
        stack,
        'AllExceptionsFilter',
        { status, protocol: 'GRAPHQL' },
      );
      return exception;
    }

    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    this.logger.error(
      `HTTP ${status} on ${request.method} ${request.originalUrl}`,
      stack,
      'AllExceptionsFilter',
      {
        status,
        method: request.method,
        path: request.originalUrl,
        clientMessage,
      },
    );

    return response.status(status).json({
      success: false,
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.originalUrl,
      message: clientMessage,
    });
  }

  /**
   * Extrae un mensaje seguro para el cliente evitando filtrar errores internos no controlados.
   *
   * @param {unknown} exception Excepción capturada.
   * @param {boolean} isHttpException Indica si corresponde a una `HttpException` controlada.
   * @returns {string | string[]} Mensaje legible y seguro para la respuesta.
   */
  private extractClientMessage(
    exception: unknown,
    isHttpException: boolean,
  ): string | string[] {
    if (!isHttpException) {
      return 'Internal server error';
    }

    const exceptionResponse = (exception as HttpException).getResponse();
    if (typeof exceptionResponse === 'string') {
      return exceptionResponse;
    }

    if (
      exceptionResponse &&
      typeof exceptionResponse === 'object' &&
      'message' in exceptionResponse
    ) {
      const msg = (exceptionResponse as { message: string | string[] }).message;
      return msg;
    }

    return (exception as HttpException).message;
  }
}
