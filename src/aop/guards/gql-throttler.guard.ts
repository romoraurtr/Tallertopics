import { ExecutionContext, Injectable } from '@nestjs/common';
import { GqlContextType, GqlExecutionContext } from '@nestjs/graphql';
import { ThrottlerGuard } from '@nestjs/throttler';

/**
 * Guard AOP de limitación de tasa (Rate Limiting) compatible con REST y GraphQL.
 * Extiende `ThrottlerGuard` para extraer correctamente los objetos `req` y `res`
 * tanto en peticiones HTTP estándar como en consultas/mutaciones GraphQL.
 */
@Injectable()
export class GqlThrottlerGuard extends ThrottlerGuard {
  /**
   * Obtiene los objetos de solicitud y respuesta Express desde el contexto actual.
   *
   * @param {ExecutionContext} context Contexto de ejecución de NestJS.
   * @returns {{ req: Record<string, unknown>; res: Record<string, unknown> }} Objetos de petición y respuesta.
   */
  getRequestResponse(context: ExecutionContext): {
    req: Record<string, unknown>;
    res: Record<string, unknown>;
  } {
    if (context.getType<GqlContextType>() === 'graphql') {
      const gqlCtx = GqlExecutionContext.create(context);
      const ctx = gqlCtx.getContext<{
        req?: Record<string, unknown>;
        res?: Record<string, unknown>;
      }>();
      return {
        req: ctx?.req || {},
        res: ctx?.res || {},
      };
    }

    const http = context.switchToHttp();
    return {
      req: http.getRequest(),
      res: http.getResponse(),
    };
  }
}
