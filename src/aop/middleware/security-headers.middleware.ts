import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

/**
 * Middleware AOP que inyecta cabeceras HTTP de seguridad en todas las respuestas
 * del servidor para prevenir ataques de XSS, clickjacking y MIME sniffing.
 */
@Injectable()
export class SecurityHeadersMiddleware implements NestMiddleware {
  /**
   * Aplica cabeceras de endurecimiento HTTP y políticas CSP según la ruta solicitada.
   *
   * @param {Request} req Objeto de solicitud entrante de Express.
   * @param {Response} res Objeto de respuesta saliente de Express.
   * @param {NextFunction} next Función callback para continuar al siguiente middleware.
   * @returns {void}
   */
  use(req: Request, res: Response, next: NextFunction): void {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

    const path = req.originalUrl || req.url || '/';

    if (path.startsWith('/api') || path.startsWith('/graphql')) {
      res.setHeader('Cache-Control', 'no-store');
    }

    // TODO(security): Swagger UI (/api-docs) y Apollo Sandbox (/graphql) requieren scripts/estilos
    // propios para sus paneles interactivos de documentación. En producción estos endpoints deberían
    // deshabilitarse o restringirse detrás de autenticación/VPN.
    const isDocsOrPlayground =
      path.startsWith('/api-docs') || path.startsWith('/graphql');

    if (!isDocsOrPlayground) {
      res.setHeader(
        'Content-Security-Policy',
        [
          "default-src 'self'",
          "script-src 'self'",
          "style-src 'self'",
          "img-src 'self' data:",
          "font-src 'self'",
          "connect-src 'self'",
          "object-src 'none'",
          "frame-ancestors 'none'",
          "base-uri 'self'",
          "form-action 'self'",
        ].join('; '),
      );
    }

    next();
  }
}
