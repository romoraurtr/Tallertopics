# Base Científica de Exploración Planetaria — API REST, GraphQL y AOP

Servidor desarrollado en **NestJS** para la materia **Tópicos Especiales de Programación** que expone simultáneamente una **API REST** documentada con **Swagger (`/api-docs`)**, una **API GraphQL (`/graphql`)** y una **interfaz web (`/`)** para catalogar muestras geológicas y anomalías biológicas halladas en distintos sectores de un planeta.

El proyecto aplica **Programación Orientada a Aspectos (AOP)**, **Clean Code**, documentación **JSDoc**, sistema de **logging estructurado** y flujo de trabajo **GitFlow**.

---

## Arquitectura y Ciclo de Vida AOP (NestJS Request Lifecycle)

```mermaid
flowchart LR
    Client["Cliente Web / Swagger / GraphQL"] --> MW["SecurityHeadersMiddleware"]
    MW --> Guard["GqlThrottlerGuard"]
    Guard --> PreLog["LoggingInterceptor (Before Advice)"]
    PreLog --> Pipes["SanitizeInputPipe + ValidationPipe"]
    Pipes --> Handler["SamplesController (REST) / SamplesResolver (GraphQL)"]
    Handler --> Service["SamplesService (Lógica de Dominio)"]
    Service --> PostTransform["TransformResponseInterceptor (REST)"]
    PostTransform --> PostLog["LoggingInterceptor (After Advice + Bottleneck Check)"]
    Handler -. Error .-> Filter["AllExceptionsFilter (After-Throwing Advice)"]
    PreLog --> Logger["AppLoggerService (Consola + logs/*.log)"]
    PostLog --> Logger
    Filter --> Logger
```

---

## Estructura del Proyecto

Organización modular y sencilla basada en responsabilidades claras:

```text
planetary-samples-api/
├── .env.example                 # Plantilla de variables de entorno
├── .gitignore                   # Excluye node_modules/, .env, dist/, logs/
├── README.md                    # Documentación de uso y arquitectura
├── package.json
├── package-lock.json
├── public/                      # Interfaz web servida con app.useStaticAssets
│   ├── index.html
│   ├── styles.css
│   └── app.js
└── src/
    ├── main.ts                  # Arranque NestExpressApplication + Static Assets + Swagger
    ├── app.module.ts            # Módulo raíz (GraphQL, Throttler, AopModule, SamplesModule)
    ├── config/
    │   └── environment.ts       # Variables de entorno centralizadas con valores por defecto
    ├── docs/
    │   └── swagger.ts           # Configuración OpenAPI / Swagger en /api-docs
    ├── aop/                     # Capa de Programación Orientada a Aspectos
    │   ├── aop.module.ts
    │   ├── logger/
    │   │   └── app-logger.service.ts
    │   ├── interceptors/
    │   │   ├── logging.interceptor.ts
    │   │   ├── logging.interceptor.spec.ts
    │   │   └── transform-response.interceptor.ts
    │   ├── filters/
    │   │   └── all-exceptions.filter.ts
    │   ├── pipes/
    │   │   └── sanitize-input.pipe.ts
    │   ├── guards/
    │   │   └── gql-throttler.guard.ts
    │   └── middleware/
    │       └── security-headers.middleware.ts
    └── modules/
        └── samples/             # Módulo de dominio de muestras planetarias
            ├── samples.module.ts
            ├── samples.controller.ts
            ├── samples.resolver.ts
            ├── samples.service.ts
            ├── samples.service.spec.ts
            ├── entities/sample.entity.ts
            ├── enums/sample.enums.ts
            └── dto/
                ├── create-sample.dto.ts
                ├── update-sample.dto.ts
                ├── filter-sample.dto.ts
                ├── create-sample.input.ts
                ├── update-sample.input.ts
                └── filter-sample.input.ts
```

---

## Modelo de Datos de Muestras

| Campo | Tipo | Valores / Restricciones |
| :--- | :--- | :--- |
| `id` | `UUID v4` | Identificador único generado automáticamente |
| `title` | `string` | Obligatorio (3 a 120 caracteres) |
| `description` | `string` | Obligatorio (5 a 1000 caracteres) |
| `status` | `SampleStatus` | `Quarantined`, `Scanning`, `Cataloged`, `Decommissioned` |
| `properties` | `SampleProperty[]` | Al menos 1 valor único entre: `Radioactive`, `Organic`, `Crystalline`, `Volatile` |
| `collectionDate` | `string (ISO 8601)` | Fecha y hora de recolección |
| `sector` | `ExplorationSector` | `Cráter Norte`, `Subsuelo Alpha`, `Zona Abisal` |
| `createdAt` / `updatedAt` | `string (ISO 8601)` | Marcas temporales de auditoría |

---

## Instalación y Ejecución

### Requisitos previos
- **Node.js** >= 18
- **npm** >= 9

### Pasos
```bash
# 1. Instalar dependencias
npm install

# 2. (Opcional) Crear archivo local de entorno sin subirlo a Git
cp .env.example .env

# 3. Iniciar en modo desarrollo
npm run start:dev

# 4. Compilar y ejecutar en producción
npm run build
npm run start:prod

# 5. Ejecutar pruebas unitarias
npm test
```

> **Nota sobre `.gitignore`:** Tanto `node_modules/` como `.env`, `dist/` y `logs/` están ignorados en `.gitignore`. Solo se versiona `.env.example` y `package-lock.json`.

### URLs disponibles al iniciar el servidor

| Servicio | URL |
| :--- | :--- |
| **Interfaz Web (REST + GraphQL)** | `http://127.0.0.1:3000/` |
| **Documentación Swagger (OpenAPI)** | `http://127.0.0.1:3000/api-docs` |
| **API REST Base** | `http://127.0.0.1:3000/api/samples` |
| **API GraphQL y Apollo Sandbox** | `http://127.0.0.1:3000/graphql` |

---

## Uso de la API REST (`/api/samples`)

La documentación interactiva completa está disponible en **`/api-docs`**.

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/samples` | Lista muestras con filtros opcionales (`status`, `sector`, `property`, `search`) |
| `GET` | `/api/samples/:id` | Consulta una muestra por su UUID |
| `POST` | `/api/samples` | Crea una nueva muestra |
| `PATCH` | `/api/samples/:id` | Actualiza parcialmente una muestra existente |
| `DELETE` | `/api/samples/:id` | Elimina una muestra del catálogo |

### Ejemplo rápido (`curl`)
```bash
curl -s -X POST http://127.0.0.1:3000/api/samples \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Cristal de Basalto Luminiscente",
    "description": "Fragmento cristalino hallado en el borde norte con emisión fotónica.",
    "status": "Scanning",
    "properties": ["Crystalline", "Radioactive"],
    "collectionDate": "2026-12-16T14:30:00.000Z",
    "sector": "Cráter Norte"
  }'
```

---

## Uso de la API GraphQL (`/graphql`)

### Query: Listar muestras con filtro
```graphql
query {
  samples(filter: { sector: CRATER_NORTE }) {
    id
    title
    description
    status
    properties
    collectionDate
    sector
  }
}
```

### Mutation: Crear una muestra
```graphql
mutation {
  createSample(
    input: {
      title: "Espora Bioluminiscente Abisal"
      description: "Organismo multicelular hallado junto a chimeneas hidrotermales."
      status: QUARANTINED
      properties: [ORGANIC, VOLATILE]
      collectionDate: "2026-12-16T10:00:00.000Z"
      sector: ZONA_ABISAL
    }
  ) {
    id
    title
    status
    sector
  }
}
```

### Mutations de actualización y eliminación
```graphql
mutation {
  updateSample(id: "<UUID>", input: { status: CATALOGED }) {
    id
    title
    status
  }
}

mutation {
  deleteSample(id: "<UUID>")
}
```

---

## Programación Orientada a Aspectos (AOP) y Logging

Los intereses transversales están encapsulados en `src/aop/` y registrados globalmente en `AopModule`:

- **Join-points y Point-cuts:** todas las invocaciones a handlers REST (`SamplesController`) y resolvers GraphQL (`SamplesResolver`).
- **`LoggingInterceptor` (Around Advice + Bottleneck Detection):** mide la latencia en milisegundos de cada operación REST/GraphQL, asigna un `requestId` de correlación y emite advertencias `[WARN]` si una petición supera `SLOW_REQUEST_THRESHOLD_MS` para detectar cuellos de botella.
- **`TransformResponseInterceptor` (After-Returning Advice):** envuelve las respuestas REST en `{ success, timestamp, path, data }` sin afectar GraphQL ni los archivos estáticos.
- **`AllExceptionsFilter` (After-Throwing Advice):** captura errores HTTP y GraphQL, registra el diagnóstico detallado en el servidor y devuelve respuestas seguras al cliente.
- **`SanitizeInputPipe` y `ValidationPipe` (Before Advice):** sanitizan cadenas y validan DTOs/Inputs antes de llegar al servicio.
- **`GqlThrottlerGuard` y `SecurityHeadersMiddleware`:** protección contra abuso de peticiones y cabeceras HTTP de seguridad.
- **`AppLoggerService`:** escribe logs estructurados en consola y en disco (`logs/server.log` y `logs/error.log`) con redacción automática de campos sensibles.

---

## Estrategia GitFlow

El repositorio sigue el modelo **GitFlow** con ramas dedicadas y commits incrementales:

- `main`: rama principal con versiones estables etiquetadas (`v1.0.0`, `v1.1.0`).
- `develop`: rama de integración de funcionalidades.
- `feature/*`: desarrollo aislado por funcionalidad (`feature/aop-and-logging`, `feature/samples-domain-and-rest-api`, `feature/graphql-api`, `feature/web-interface`, `feature/docs-and-tests`, `feature/refactor-professor-structure`).
- `release/*`: validación final y fusión hacia `main` y `develop`.
