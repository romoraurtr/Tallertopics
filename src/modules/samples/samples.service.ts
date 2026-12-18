import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateSampleDto } from './dto/create-sample.dto';
import { FilterSampleDto } from './dto/filter-sample.dto';
import { UpdateSampleDto } from './dto/update-sample.dto';
import { Sample } from './entities/sample.entity';
import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from './enums/sample.enums';

/**
 * Datos iniciales de demostración para la base científica de exploración planetaria.
 */
const INITIAL_SAMPLES: Sample[] = [
  {
    id: '8d9c4b12-7e6a-4f93-9c11-2a3f8e4d1001',
    title: 'Núcleo de Obsidiana Isotópica',
    description:
      'Formación volcánica fracturada con radiación gamma estable de baja intensidad hallada en el borde oeste.',
    status: SampleStatus.CATALOGED,
    properties: [SampleProperty.CRYSTALLINE, SampleProperty.RADIOACTIVE],
    collectionDate: '2026-12-09T08:15:00.000Z',
    sector: ExplorationSector.CRATER_NORTE,
    createdAt: '2026-12-09T09:00:00.000Z',
    updatedAt: '2026-12-09T09:00:00.000Z',
  },
  {
    id: '8d9c4b12-7e6a-4f93-9c11-2a3f8e4d1002',
    title: 'Colonia Micelial Subterránea',
    description:
      'Anomalía biológica filamentosa capaz de metabolizar compuestos de silicio en ausencia total de luz solar.',
    status: SampleStatus.QUARANTINED,
    properties: [SampleProperty.ORGANIC, SampleProperty.VOLATILE],
    collectionDate: '2026-12-11T16:40:00.000Z',
    sector: ExplorationSector.SUBSUELO_ALPHA,
    createdAt: '2026-12-11T17:10:00.000Z',
    updatedAt: '2026-12-11T17:10:00.000Z',
  },
  {
    id: '8d9c4b12-7e6a-4f93-9c11-2a3f8e4d1003',
    title: 'Sedimento Hidrotermal Abisal',
    description:
      'Muestra mineral presurizada con trazas de compuestos orgánicos complejos y liberación de gases reactivos.',
    status: SampleStatus.SCANNING,
    properties: [
      SampleProperty.ORGANIC,
      SampleProperty.CRYSTALLINE,
      SampleProperty.VOLATILE,
    ],
    collectionDate: '2026-12-13T21:20:00.000Z',
    sector: ExplorationSector.ZONA_ABISAL,
    createdAt: '2026-12-13T22:00:00.000Z',
    updatedAt: '2026-12-13T22:00:00.000Z',
  },
];

/**
 * Servicio de dominio que encapsula las operaciones CRUD y de filtrado
 * sobre las muestras geológicas y anomalías biológicas.
 * Es compartido tanto por `SamplesController` (REST) como por `SamplesResolver` (GraphQL).
 */
@Injectable()
export class SamplesService {
  private readonly logger = new Logger(SamplesService.name);
  private samples: Sample[] = INITIAL_SAMPLES.map((sample) => ({
    ...sample,
    properties: [...sample.properties],
  }));

  /**
   * Lista todas las muestras registradas aplicando filtros opcionales.
   *
   * @param {FilterSampleDto} [filter] Criterios opcionales (estado, sector, propiedad o texto).
   * @returns {Sample[]} Arreglo de muestras que cumplen con los filtros.
   */
  findAll(filter?: FilterSampleDto): Sample[] {
    let results = this.samples.map((sample) => ({
      ...sample,
      properties: [...sample.properties],
    }));

    if (filter?.status) {
      results = results.filter((sample) => sample.status === filter.status);
    }

    if (filter?.sector) {
      results = results.filter((sample) => sample.sector === filter.sector);
    }

    if (filter?.property) {
      results = results.filter((sample) =>
        sample.properties.includes(filter.property!),
      );
    }

    if (filter?.search) {
      const normalizedQuery = filter.search.toLowerCase();
      results = results.filter(
        (sample) =>
          sample.title.toLowerCase().includes(normalizedQuery) ||
          sample.description.toLowerCase().includes(normalizedQuery),
      );
    }

    return results;
  }

  /**
   * Obtiene una muestra específica por su identificador único UUID.
   *
   * @param {string} id Identificador UUID de la muestra buscada.
   * @returns {Sample} Muestra correspondiente al ID.
   * @throws {NotFoundException} Si no existe una muestra con el ID indicado.
   */
  findOne(id: string): Sample {
    const sample = this.samples.find((item) => item.id === id);
    if (!sample) {
      throw new NotFoundException(`Muestra con ID "${id}" no encontrada.`);
    }
    return { ...sample, properties: [...sample.properties] };
  }

  /**
   * Crea y almacena una nueva muestra geológica o anomalía biológica.
   *
   * @param {CreateSampleDto} createSampleDto Datos validados de la nueva muestra.
   * @returns {Sample} Muestra recién creada con identificador y marcas temporales.
   */
  create(createSampleDto: CreateSampleDto): Sample {
    const now = new Date().toISOString();
    const newSample: Sample = {
      id: randomUUID(),
      title: createSampleDto.title,
      description: createSampleDto.description,
      status: createSampleDto.status,
      properties: [...createSampleDto.properties],
      collectionDate: createSampleDto.collectionDate,
      sector: createSampleDto.sector,
      createdAt: now,
      updatedAt: now,
    };

    this.samples.push(newSample);
    this.logger.log(
      `Muestra creada: ${newSample.id} (${newSample.sector} | ${newSample.status})`,
    );
    return { ...newSample, properties: [...newSample.properties] };
  }

  /**
   * Actualiza parcialmente los atributos de una muestra existente.
   *
   * @param {string} id Identificador UUID de la muestra a modificar.
   * @param {UpdateSampleDto} updateSampleDto Campos validados a actualizar.
   * @returns {Sample} Muestra actualizada.
   * @throws {NotFoundException} Si la muestra no existe.
   */
  update(id: string, updateSampleDto: UpdateSampleDto): Sample {
    const index = this.samples.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new NotFoundException(`Muestra con ID "${id}" no encontrada.`);
    }

    const existing = this.samples[index];
    const updatedSample: Sample = {
      ...existing,
      ...updateSampleDto,
      id: existing.id,
      properties: updateSampleDto.properties
        ? [...updateSampleDto.properties]
        : [...existing.properties],
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    };

    this.samples[index] = updatedSample;
    this.logger.log(
      `Muestra actualizada: ${updatedSample.id} (estado: ${updatedSample.status})`,
    );
    return { ...updatedSample, properties: [...updatedSample.properties] };
  }

  /**
   * Elimina permanentemente una muestra del catálogo por su identificador UUID.
   *
   * @param {string} id Identificador UUID de la muestra a eliminar.
   * @returns {{ deleted: boolean; id: string }} Confirmación de eliminación.
   * @throws {NotFoundException} Si la muestra no existe.
   */
  remove(id: string): { deleted: boolean; id: string } {
    const initialLength = this.samples.length;
    this.samples = this.samples.filter((item) => item.id !== id);

    if (this.samples.length === initialLength) {
      throw new NotFoundException(`Muestra con ID "${id}" no encontrada.`);
    }

    this.logger.log(`Muestra eliminada: ${id}`);
    return { deleted: true, id };
  }
}
