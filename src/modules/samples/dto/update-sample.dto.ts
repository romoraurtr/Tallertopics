import { PartialType } from '@nestjs/swagger';
import { CreateSampleDto } from './create-sample.dto';

/**
 * DTO para la actualización parcial de una muestra existente a través de la API REST.
 * Hereda todas las propiedades, validaciones y metadatos Swagger de `CreateSampleDto`
 * haciéndolas opcionales.
 */
export class UpdateSampleDto extends PartialType(CreateSampleDto) {}
