import { Field, InputType } from '@nestjs/graphql';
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
 * Tipo de entrada GraphQL (`InputType`) para crear una nueva muestra planetaria.
 * Aplica las mismas reglas de validación estricta que el DTO REST.
 */
@InputType({
  description: 'Datos necesarios para registrar una nueva muestra planetaria.',
})
export class CreateSampleInput {
  /**
   * Título identificador de la muestra.
   */
  @Field({ description: 'Título de la muestra (entre 3 y 120 caracteres).' })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(120)
  title: string;

  /**
   * Descripción detallada de la muestra geológica o anomalía biológica.
   */
  @Field({ description: 'Descripción detallada de la muestra (entre 5 y 1000 caracteres).' })
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(1000)
  description: string;

  /**
   * Estado actual de la muestra dentro del flujo del laboratorio.
   */
  @Field(() => SampleStatus, { description: 'Estado actual de la muestra.' })
  @IsEnum(SampleStatus)
  status: SampleStatus;

  /**
   * Propiedades físico-químicas o biológicas detectadas (al menos una).
   */
  @Field(() => [SampleProperty], {
    description: 'Propiedades detectadas en la muestra (mínimo 1).',
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsEnum(SampleProperty, { each: true })
  properties: SampleProperty[];

  /**
   * Fecha de recolección en formato ISO 8601.
   */
  @Field({ description: 'Fecha de recolección en formato ISO 8601.' })
  @IsISO8601()
  collectionDate: string;

  /**
   * Sector o bioma de exploración planetaria donde se halló la muestra.
   */
  @Field(() => ExplorationSector, {
    description: 'Sector o bioma de exploración planetaria.',
  })
  @IsEnum(ExplorationSector)
  sector: ExplorationSector;
}
