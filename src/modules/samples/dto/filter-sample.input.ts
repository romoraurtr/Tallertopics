import { Field, InputType } from '@nestjs/graphql';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from '../enums/sample.enums';

/**
 * Tipo de entrada GraphQL (`InputType`) para filtrar consultas de muestras planetarias.
 */
@InputType({
  description: 'Filtros opcionales para consultar el catálogo de muestras.',
})
export class FilterSampleInput {
  /**
   * Filtra por estado actual de la muestra.
   */
  @Field(() => SampleStatus, {
    nullable: true,
    description: 'Filtrar por estado actual.',
  })
  @IsOptional()
  @IsEnum(SampleStatus)
  status?: SampleStatus;

  /**
   * Filtra por sector o bioma planetario.
   */
  @Field(() => ExplorationSector, {
    nullable: true,
    description: 'Filtrar por sector o bioma de exploración.',
  })
  @IsOptional()
  @IsEnum(ExplorationSector)
  sector?: ExplorationSector;

  /**
   * Filtra por una propiedad detectada específica.
   */
  @Field(() => SampleProperty, {
    nullable: true,
    description: 'Filtrar por una propiedad detectada.',
  })
  @IsOptional()
  @IsEnum(SampleProperty)
  property?: SampleProperty;

  /**
   * Búsqueda parcial por texto en título o descripción.
   */
  @Field({
    nullable: true,
    description: 'Búsqueda de texto en título o descripción.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}
