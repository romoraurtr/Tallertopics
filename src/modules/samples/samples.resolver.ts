import { ParseUUIDPipe } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CreateSampleInput } from './dto/create-sample.input';
import { FilterSampleInput } from './dto/filter-sample.input';
import { UpdateSampleInput } from './dto/update-sample.input';
import { Sample } from './entities/sample.entity';
import { SamplesService } from './samples.service';

/**
 * Resolver GraphQL para gestionar muestras geológicas y anomalías biológicas.
 * Expone queries y mutations en `/graphql`, compartiendo la misma capa de negocio
 * (`SamplesService`) y aspectos transversales AOP que la API REST.
 *
 * TODO(security): Esta API corresponde a un taller académico demostrativo con interfaz pública;
 * en un entorno de producción se debe proteger mediante autenticación JWT/OAuth2 y RBAC.
 */
@Resolver(() => Sample)
export class SamplesResolver {
  /**
   * Inicializa el resolver inyectando el servicio de dominio de muestras.
   *
   * @param {SamplesService} samplesService Servicio de negocio para operaciones CRUD.
   */
  constructor(private readonly samplesService: SamplesService) {}

  /**
   * Query GraphQL que lista todas las muestras catalogadas con filtrado opcional.
   *
   * @param {FilterSampleInput} [filter] Criterios opcionales de filtrado.
   * @returns {Sample[]} Lista de muestras coincidentes.
   */
  @Query(() => [Sample], {
    name: 'samples',
    description: 'Obtiene el catálogo de muestras geológicas y anomalías biológicas.',
  })
  findAll(
    @Args('filter', { nullable: true }) filter?: FilterSampleInput,
  ): Sample[] {
    return this.samplesService.findAll(filter);
  }

  /**
   * Query GraphQL que obtiene una muestra específica por su identificador UUID.
   *
   * @param {string} id Identificador único UUID de la muestra.
   * @returns {Sample} Muestra encontrada.
   */
  @Query(() => Sample, {
    name: 'sample',
    description: 'Obtiene una muestra específica por su identificador único UUID.',
  })
  findOne(@Args('id', { type: () => ID }, ParseUUIDPipe) id: string): Sample {
    return this.samplesService.findOne(id);
  }

  /**
   * Mutation GraphQL que registra una nueva muestra en el catálogo.
   *
   * @param {CreateSampleInput} input Datos validados de la nueva muestra.
   * @returns {Sample} Muestra recién creada.
   */
  @Mutation(() => Sample, {
    name: 'createSample',
    description: 'Crea y cataloga una nueva muestra geológica o anomalía biológica.',
  })
  createSample(@Args('input') input: CreateSampleInput): Sample {
    return this.samplesService.create(input);
  }

  /**
   * Mutation GraphQL que actualiza los campos de una muestra existente.
   *
   * @param {string} id Identificador único UUID de la muestra a modificar.
   * @param {UpdateSampleInput} input Campos parciales a actualizar.
   * @returns {Sample} Muestra actualizada.
   */
  @Mutation(() => Sample, {
    name: 'updateSample',
    description: 'Actualiza parcialmente una muestra existente por su UUID.',
  })
  updateSample(
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
    @Args('input') input: UpdateSampleInput,
  ): Sample {
    return this.samplesService.update(id, input);
  }

  /**
   * Mutation GraphQL que elimina una muestra del catálogo.
   *
   * @param {string} id Identificador único UUID de la muestra a eliminar.
   * @returns {boolean} `true` si la muestra fue eliminada satisfactoriamente.
   */
  @Mutation(() => Boolean, {
    name: 'deleteSample',
    description: 'Elimina permanentemente una muestra del catálogo por su UUID.',
  })
  deleteSample(
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
  ): boolean {
    const result = this.samplesService.remove(id);
    return result.deleted;
  }
}
