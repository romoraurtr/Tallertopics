import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsEnum,
  IsISO8601,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from '../enums/sample.enums';

/**
 * Objeto de Transferencia de Datos (DTO) para la creación de una nueva muestra
 * mediante la API REST. Incluye validaciones estrictas y metadatos Swagger.
 */
export class CreateSampleDto {
  /**
   * Título de la muestra geológica o anomalía biológica.
   */
  @ApiProperty({
    description: 'Título identificador de la muestra (entre 3 y 120 caracteres).',
    example: 'Espora Bioluminiscente Abisal',
    minLength: 3,
    maxLength: 120,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(120)
  title: string;

  /**
   * Descripción detallada de las observaciones realizadas sobre la muestra.
   */
  @ApiProperty({
    description: 'Descripción científica detallada de la muestra (entre 5 y 1000 caracteres).',
    example:
      'Microorganismo multicelular hallado junto a chimeneas hidrotermales con membrana termoestable.',
    minLength: 5,
    maxLength: 1000,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(1000)
  description: string;

  /**
   * Estado inicial de la muestra en el protocolo del laboratorio.
   */
  @ApiProperty({
    description: 'Estado actual de la muestra.',
    enum: SampleStatus,
    example: SampleStatus.QUARANTINED,
  })
  @IsEnum(SampleStatus)
  status: SampleStatus;

  /**
   * Lista de propiedades detectadas (al menos una, sin duplicados).
   */
  @ApiProperty({
    description: 'Propiedades detectadas en la muestra (mínimo 1, sin duplicados).',
    enum: SampleProperty,
    isArray: true,
    example: [SampleProperty.ORGANIC, SampleProperty.VOLATILE],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsEnum(SampleProperty, { each: true })
  properties: SampleProperty[];

  /**
   * Fecha de recolección en formato ISO 8601.
   */
  @ApiProperty({
    description: 'Fecha de recolección de la muestra en formato ISO 8601.',
    example: '2026-12-12T10:00:00.000Z',
  })
  @IsISO8601()
  collectionDate: string;

  /**
   * Sector o bioma de exploración planetaria donde se halló la muestra.
   */
  @ApiProperty({
    description: 'Sector o bioma de exploración planetaria.',
    enum: ExplorationSector,
    example: ExplorationSector.ZONA_ABISAL,
  })
  @IsEnum(ExplorationSector)
  sector: ExplorationSector;
}
