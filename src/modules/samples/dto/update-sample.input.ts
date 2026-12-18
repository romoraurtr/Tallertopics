import { InputType, PartialType } from '@nestjs/graphql';
import { CreateSampleInput } from './create-sample.input';

/**
 * Tipo de entrada GraphQL (`InputType`) para actualizar parcialmente una muestra existente.
 * Hereda todos los campos y validaciones de `CreateSampleInput` de forma opcional.
 */
@InputType({
  description: 'Campos opcionales para actualizar una muestra planetaria existente.',
})
export class UpdateSampleInput extends PartialType(CreateSampleInput) {}
