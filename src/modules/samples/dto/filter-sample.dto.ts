import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from '../enums/sample.enums';

/**
 * DTO de filtros opcionales para consultar muestras mediante parámetros query en REST.
 */
export class FilterSampleDto {
  /**
   * Filtra muestras por su estado actual.
   */
  @ApiPropertyOptional({
    description: 'Filtrar muestras por estado actual.',
    enum: SampleStatus,
  })
  @IsOptional()
  @IsEnum(SampleStatus)
  status?: SampleStatus;

  /**
   * Filtra muestras por sector o bioma de exploración.
   */
  @ApiPropertyOptional({
    description: 'Filtrar muestras por sector o bioma planetario.',
    enum: ExplorationSector,
  })
  @IsOptional()
  @IsEnum(ExplorationSector)
  sector?: ExplorationSector;

  /**
   * Filtra muestras que contengan una propiedad específica detectada.
   */
  @ApiPropertyOptional({
    description: 'Filtrar muestras que posean la propiedad indicada.',
    enum: SampleProperty,
  })
  @IsOptional()
  @IsEnum(SampleProperty)
  property?: SampleProperty;

  /**
   * Búsqueda de texto libre sobre el título o la descripción de la muestra.
   */
  @ApiPropertyOptional({
    description: 'Texto de búsqueda parcial en título o descripción.',
    example: 'cristal',
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}
