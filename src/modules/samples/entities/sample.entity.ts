import { Field, ID, ObjectType } from '@nestjs/graphql';
import { ApiProperty } from '@nestjs/swagger';
import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from '../enums/sample.enums';

/**
 * Entidad de dominio que representa una muestra geológica o anomalía biológica
 * catalogada por la base científica de exploración planetaria.
 * Decorada simultáneamente para la documentación OpenAPI (Swagger) y el esquema GraphQL.
 */
@ObjectType({
  description:
    'Muestra geológica o anomalía biológica recolectada en un sector planetario.',
})
export class Sample {
  /**
   * Identificador único universal (UUID v4) de la muestra.
   */
  @ApiProperty({
    description: 'Identificador único universal (UUID) de la muestra.',
    example: '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d',
  })
  @Field(() => ID, { description: 'Identificador único de la muestra.' })
  id: string;

  /**
   * Título breve e identificativo de la muestra.
   */
  @ApiProperty({
    description: 'Título descriptivo de la muestra recolectada.',
    example: 'Cristal de Basalto Luminiscente',
  })
  @Field({ description: 'Título de la muestra.' })
  title: string;

  /**
   * Descripción detallada de los hallazgos observados en campo o laboratorio.
   */
  @ApiProperty({
    description: 'Descripción científica detallada de la muestra o anomalía.',
    example:
      'Fragmento cristalino con emisión fotónica intermitente y trazas isotópicas inusuales.',
  })
  @Field({ description: 'Descripción detallada de la muestra.' })
  description: string;

  /**
   * Estado actual de contención o análisis de la muestra.
   */
  @ApiProperty({
    description: 'Estado actual de la muestra dentro del laboratorio.',
    enum: SampleStatus,
    example: SampleStatus.SCANNING,
  })
  @Field(() => SampleStatus, { description: 'Estado actual de la muestra.' })
  status: SampleStatus;

  /**
   * Conjunto de propiedades físico-químicas o biológicas detectadas.
   */
  @ApiProperty({
    description: 'Lista de propiedades detectadas en la muestra.',
    enum: SampleProperty,
    isArray: true,
    example: [SampleProperty.CRYSTALLINE, SampleProperty.RADIOACTIVE],
  })
  @Field(() => [SampleProperty], {
    description: 'Propiedades detectadas en la muestra.',
  })
  properties: SampleProperty[];

  /**
   * Fecha y hora de recolección en formato ISO 8601.
   */
  @ApiProperty({
    description: 'Fecha de recolección de la muestra en formato ISO 8601.',
    example: '2026-12-10T14:30:00.000Z',
  })
  @Field({ description: 'Fecha de recolección en formato ISO 8601.' })
  collectionDate: string;

  /**
   * Sector o bioma planetario donde fue hallada la muestra.
   */
  @ApiProperty({
    description: 'Sector o bioma de exploración planetaria.',
    enum: ExplorationSector,
    example: ExplorationSector.CRATER_NORTE,
  })
  @Field(() => ExplorationSector, {
    description: 'Sector o bioma donde se recolectó la muestra.',
  })
  sector: ExplorationSector;

  /**
   * Marca temporal de creación del registro en el sistema.
   */
  @ApiProperty({
    description: 'Fecha de creación del registro en el catálogo (ISO 8601).',
    example: '2026-12-10T15:00:00.000Z',
  })
  @Field({ description: 'Fecha de creación del registro.' })
  createdAt: string;

  /**
   * Marca temporal de la última actualización del registro.
   */
  @ApiProperty({
    description: 'Fecha de última actualización del registro (ISO 8601).',
    example: '2026-12-11T09:15:00.000Z',
  })
  @Field({ description: 'Fecha de última actualización del registro.' })
  updatedAt: string;
}
