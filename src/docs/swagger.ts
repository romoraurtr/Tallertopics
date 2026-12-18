import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

/**
 * Configura y monta la documentación interactiva OpenAPI / Swagger en `/api-docs`.
 * Centraliza los metadatos de la API REST siguiendo la organización modular del curso.
 *
 * @param {INestApplication} app Instancia de la aplicación NestJS.
 * @returns {void}
 */
export function setupSwagger(app: INestApplication): void {
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Base Científica de Exploración Planetaria API')
    .setDescription(
      'API REST y GraphQL para catalogar muestras geológicas y anomalías biológicas recolectadas en distintos sectores planetarios. Implementada en NestJS con Programación Orientada a Aspectos (AOP), Clean Code y JSDoc.',
    )
    .setVersion('1.1.0')
    .addTag(
      'Muestras Planetarias (REST)',
      'Operaciones CRUD sobre muestras geológicas y anomalías biológicas',
    )
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api-docs', app, document, {
    customSiteTitle: 'Swagger — Exploración Planetaria API',
  });
}
