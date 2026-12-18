import { registerEnumType } from '@nestjs/graphql';

/**
 * Estados posibles del ciclo de vida de una muestra geológica o anomalía biológica.
 */
export enum SampleStatus {
  QUARANTINED = 'Quarantined',
  SCANNING = 'Scanning',
  CATALOGED = 'Cataloged',
  DECOMMISSIONED = 'Decommissioned',
}

/**
 * Propiedades físicas, químicas o biológicas detectadas en una muestra.
 */
export enum SampleProperty {
  RADIOACTIVE = 'Radioactive',
  ORGANIC = 'Organic',
  CRYSTALLINE = 'Crystalline',
  VOLATILE = 'Volatile',
}

/**
 * Sectores o biomas planetarios de donde se recolectan las muestras.
 */
export enum ExplorationSector {
  CRATER_NORTE = 'Cráter Norte',
  SUBSUELO_ALPHA = 'Subsuelo Alpha',
  ZONA_ABISAL = 'Zona Abisal',
}

registerEnumType(SampleStatus, {
  name: 'SampleStatus',
  description: 'Estado actual de procesamiento de una muestra planetaria.',
});

registerEnumType(SampleProperty, {
  name: 'SampleProperty',
  description: 'Propiedades detectadas durante el análisis de la muestra.',
});

registerEnumType(ExplorationSector, {
  name: 'ExplorationSector',
  description: 'Sector o bioma planetario donde se recolectó la muestra.',
});
