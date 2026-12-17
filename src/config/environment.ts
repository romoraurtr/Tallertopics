/**
 * Configuración centralizada de variables de entorno del servidor.
 * Permite ejecutar el proyecto con valores por defecto seguros o cargar un archivo `.env`
 * mediante Node nativo (`node --env-file=.env`) o `@nestjs/config`.
 */
export const environment = {
  /** Dirección de red donde escucha el servidor (127.0.0.1 por defecto). */
  host: process.env.HOST ?? '127.0.0.1',

  /** Puerto HTTP del servidor. */
  port: Number(process.env.PORT ?? 3000),

  /** Entorno de ejecución actual (`development`, `production` o `test`). */
  nodeEnv: process.env.NODE_ENV ?? 'development',

  /** Nivel mínimo de logging (`debug`, `info`, `warn`, `error`). */
  logLevel: process.env.LOG_LEVEL ?? 'debug',

  /** Umbral en milisegundos para alertar sobre cuellos de botella (AOP Performance Advice). */
  slowRequestThresholdMs: Number(process.env.SLOW_REQUEST_THRESHOLD_MS ?? 250),

  /** Lista blanca de orígenes autorizados para peticiones CORS. */
  corsOrigins: (
    process.env.CORS_ORIGINS ?? 'http://127.0.0.1:3000,http://localhost:3000'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
};
