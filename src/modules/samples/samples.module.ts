import { Module } from '@nestjs/common';
import { SamplesController } from './samples.controller';
import { SamplesService } from './samples.service';

/**
 * Módulo de dominio encargado de la catalogación de muestras planetarias.
 * Agrupa inicialmente el servicio de negocio y el controlador REST.
 */
@Module({
  controllers: [SamplesController],
  providers: [SamplesService],
  exports: [SamplesService],
})
export class SamplesModule {}
