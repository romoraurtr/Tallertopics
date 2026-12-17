import { Injectable, LoggerService } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Niveles de severidad soportados por el sistema de logging del servidor.
 */
export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

/**
 * Prioridad numérica de cada nivel de log para filtrado por entorno.
 */
const LOG_LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

/**
 * Claves sensibles que deben ser redactadas antes de escribir en logs.
 */
const SENSITIVE_KEYS = new Set([
  'password',
  'token',
  'authorization',
  'secret',
  'cookie',
  'apikey',
  'api_key',
]);

/**
 * Servicio centralizado de logging estructurado para el servidor NestJS.
 * Registra eventos tanto en consola como en archivos persistentes (`logs/server.log` y `logs/error.log`),
 * aplicando sanitización de datos sensibles y filtrado por nivel configurado.
 */
@Injectable()
export class AppLoggerService implements LoggerService {
  private readonly logsDir: string;
  private readonly serverLogPath: string;
  private readonly errorLogPath: string;
  private readonly minLevel: LogLevel;

  /**
   * Inicializa las rutas de almacenamiento de logs y verifica el directorio destino.
   */
  constructor() {
    this.logsDir = path.resolve(process.cwd(), 'logs');
    this.serverLogPath = path.join(this.logsDir, 'server.log');
    this.errorLogPath = path.join(this.logsDir, 'error.log');

    const configuredLevel = (process.env.LOG_LEVEL || 'debug').toLowerCase() as LogLevel;
    this.minLevel = configuredLevel in LOG_LEVEL_PRIORITY ? configuredLevel : 'info';

    this.ensureLogDirectoryExists();
  }

  /**
   * Registra un mensaje informativo estándar.
   *
   * @param {string} message Mensaje descriptivo del evento.
   * @param {string} [context] Contexto o componente origen del log.
   * @param {Record<string, unknown>} [metadata] Metadatos adicionales estructurados.
   * @returns {void}
   */
  log(message: string, context?: string, metadata?: Record<string, unknown>): void {
    this.writeLog('info', message, context, metadata);
  }

  /**
   * Registra un mensaje de error junto con su traza opcional.
   *
   * @param {string} message Descripción del error ocurrido.
   * @param {string} [trace] Traza de pila del error para diagnóstico interno.
   * @param {string} [context] Contexto o componente donde ocurrió el error.
   * @param {Record<string, unknown>} [metadata] Metadatos adicionales del error.
   * @returns {void}
   */
  error(
    message: string,
    trace?: string,
    context?: string,
    metadata?: Record<string, unknown>,
  ): void {
    const mergedMeta: Record<string, unknown> = {
      ...(metadata || {}),
      ...(trace ? { trace } : {}),
    };
    this.writeLog('error', message, context, mergedMeta);
  }

  /**
   * Registra una advertencia operativa.
   *
   * @param {string} message Mensaje de advertencia.
   * @param {string} [context] Contexto o componente origen.
   * @param {Record<string, unknown>} [metadata] Metadatos adicionales.
   * @returns {void}
   */
  warn(message: string, context?: string, metadata?: Record<string, unknown>): void {
    this.writeLog('warn', message, context, metadata);
  }

  /**
   * Registra información detallada de depuración.
   *
   * @param {string} message Mensaje de depuración.
   * @param {string} [context] Contexto o componente origen.
   * @param {Record<string, unknown>} [metadata] Metadatos adicionales.
   * @returns {void}
   */
  debug(message: string, context?: string, metadata?: Record<string, unknown>): void {
    this.writeLog('debug', message, context, metadata);
  }

  /**
   * Registra mensajes verbosos delegándolos al nivel debug.
   *
   * @param {string} message Mensaje detallado.
   * @param {string} [context] Contexto o componente origen.
   * @returns {void}
   */
  verbose(message: string, context?: string): void {
    this.writeLog('debug', message, context);
  }

  /**
   * Garantiza que el directorio local de logs exista antes de escribir archivos.
   *
   * @returns {void}
   */
  private ensureLogDirectoryExists(): void {
    if (!fs.existsSync(this.logsDir)) {
      fs.mkdirSync(this.logsDir, { recursive: true });
    }
  }

  /**
   * Sanitiza recursivamente un objeto de metadatos redactando valores de claves sensibles.
   *
   * @param {Record<string, unknown>} [metadata] Objeto con metadatos sin sanitizar.
   * @returns {Record<string, unknown> | undefined} Objeto sanitizado o undefined si no hay metadatos.
   */
  private sanitizeMetadata(
    metadata?: Record<string, unknown>,
  ): Record<string, unknown> | undefined {
    if (!metadata || Object.keys(metadata).length === 0) {
      return undefined;
    }

    const sanitized: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(metadata)) {
      if (SENSITIVE_KEYS.has(key.toLowerCase())) {
        sanitized[key] = '[REDACTED]';
      } else if (value && typeof value === 'object' && !Array.isArray(value)) {
        sanitized[key] = this.sanitizeMetadata(value as Record<string, unknown>);
      } else {
        sanitized[key] = value;
      }
    }
    return sanitized;
  }

  /**
   * Formatea y despacha un registro de log a consola y a los archivos correspondientes.
   *
   * @param {LogLevel} level Nivel de severidad del evento.
   * @param {string} message Mensaje principal del evento.
   * @param {string} [context] Nombre del módulo o clase que origina el evento.
   * @param {Record<string, unknown>} [metadata] Datos estructurados adicionales.
   * @returns {void}
   */
  private writeLog(
    level: LogLevel,
    message: string,
    context?: string,
    metadata?: Record<string, unknown>,
  ): void {
    if (LOG_LEVEL_PRIORITY[level] < LOG_LEVEL_PRIORITY[this.minLevel]) {
      return;
    }

    const timestamp = new Date().toISOString();
    const safeContext = context || 'Application';
    const safeMetadata = this.sanitizeMetadata(metadata);

    const entry = {
      timestamp,
      level: level.toUpperCase(),
      context: safeContext,
      message,
      ...(safeMetadata ? { metadata: safeMetadata } : {}),
    };

    const serialized = JSON.stringify(entry);
    const consoleLine = `[${timestamp}] [${level.toUpperCase()}] [${safeContext}] ${message}${
      safeMetadata ? ` ${JSON.stringify(safeMetadata)}` : ''
    }`;

    if (level === 'error') {
      process.stderr.write(`${consoleLine}\n`);
    } else {
      process.stdout.write(`${consoleLine}\n`);
    }

    this.appendToFile(this.serverLogPath, serialized);
    if (level === 'error' || level === 'warn') {
      this.appendToFile(this.errorLogPath, serialized);
    }
  }

  /**
   * Agrega una línea JSON al archivo de log verificado dentro del directorio de logs.
   *
   * @param {string} targetPath Ruta absoluta del archivo de log.
   * @param {string} line Línea serializada en formato JSON.
   * @returns {void}
   */
  private appendToFile(targetPath: string, line: string): void {
    const resolvedTarget = path.resolve(targetPath);
    if (!resolvedTarget.startsWith(this.logsDir + path.sep)) {
      return;
    }

    try {
      fs.appendFileSync(resolvedTarget, `${line}\n`, { encoding: 'utf-8' });
    } catch {
      // Evita interrumpir el flujo de negocio si falla la escritura en disco
    }
  }
}
