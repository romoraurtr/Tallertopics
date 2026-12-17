import { NotFoundException } from '@nestjs/common';
import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from './enums/sample.enums';
import { SamplesService } from './samples.service';

/**
 * Suite de pruebas unitarias para `SamplesService`.
 * Valida las operaciones CRUD, filtros combinados y manejo de errores.
 */
describe('SamplesService', () => {
  let service: SamplesService;

  beforeEach(() => {
    service = new SamplesService();
  });

  it('should return initial seeded planetary samples', () => {
    const samples = service.findAll();
    expect(samples.length).toBeGreaterThanOrEqual(3);
  });

  it('should filter samples by sector and property', () => {
    const filtered = service.findAll({
      sector: ExplorationSector.CRATER_NORTE,
      property: SampleProperty.RADIOACTIVE,
    });
    expect(filtered.length).toBe(1);
    expect(filtered[0].sector).toBe(ExplorationSector.CRATER_NORTE);
  });

  it('should create, find, update and remove a sample cleanly', () => {
    const created = service.create({
      title: 'Anomalía Térmica del Subsuelo',
      description: 'Muestra mineral con emisión térmica constante y trazas orgánicas.',
      status: SampleStatus.QUARANTINED,
      properties: [SampleProperty.ORGANIC, SampleProperty.VOLATILE],
      collectionDate: '2026-12-15T12:00:00.000Z',
      sector: ExplorationSector.SUBSUELO_ALPHA,
    });

    expect(created.id).toBeDefined();
    expect(service.findOne(created.id).title).toBe('Anomalía Térmica del Subsuelo');

    const updated = service.update(created.id, {
      status: SampleStatus.CATALOGED,
    });
    expect(updated.status).toBe(SampleStatus.CATALOGED);

    const deletion = service.remove(created.id);
    expect(deletion).toEqual({ deleted: true, id: created.id });
    expect(() => service.findOne(created.id)).toThrow(NotFoundException);
  });
});
