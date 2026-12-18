import { Module } from '@nestjs/common';
import { SamplesController } from './samples.controller';
import { SamplesResolver } from './samples.resolver';
import { SamplesService } from './samples.service';

/**
 * Módulo de dominio encargado de la catalogación de muestras planetarias.
 * Agrupa el servicio de negocio, el controlador REST y el resolver GraphQL.
 */
@Module({
  controllers: [SamplesController],
  providers: [SamplesService, SamplesResolver],
  exports: [SamplesService],
})
export class SamplesModule {}
