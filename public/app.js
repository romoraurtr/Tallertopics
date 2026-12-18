/**
 * Cliente web para la Base Científica de Exploración Planetaria.
 * Permite ejecutar operaciones CRUD completas alternando dinámicamente entre
 * la API REST (`/api/samples`) y la API GraphQL (`/graphql`), renderizando el DOM
 * exclusivamente mediante nodos seguros (`createElement` / `textContent`) para prevenir XSS.
 */

'use strict';

/**
 * Mapeo bidireccional entre valores de dominio (REST) y nombres de enum en GraphQL.
 */
const STATUS_TO_GQL = {
  Quarantined: 'QUARANTINED',
  Scanning: 'SCANNING',
  Cataloged: 'CATALOGED',
  Decommissioned: 'DECOMMISSIONED',
};

const GQL_TO_STATUS = {
  QUARANTINED: 'Quarantined',
  SCANNING: 'Scanning',
  CATALOGED: 'Cataloged',
  DECOMMISSIONED: 'Decommissioned',
};

const PROPERTY_TO_GQL = {
  Radioactive: 'RADIOACTIVE',
  Organic: 'ORGANIC',
  Crystalline: 'CRYSTALLINE',
  Volatile: 'VOLATILE',
};

const GQL_TO_PROPERTY = {
  RADIOACTIVE: 'Radioactive',
  ORGANIC: 'Organic',
  CRYSTALLINE: 'Crystalline',
  VOLATILE: 'Volatile',
};

const SECTOR_TO_GQL = {
  'Cráter Norte': 'CRATER_NORTE',
  'Subsuelo Alpha': 'SUBSUELO_ALPHA',
  'Zona Abisal': 'ZONA_ABISAL',
};

const GQL_TO_SECTOR = {
  CRATER_NORTE: 'Cráter Norte',
  SUBSUELO_ALPHA: 'Subsuelo Alpha',
  ZONA_ABISAL: 'Zona Abisal',
};

/**
 * Estado local de la interfaz web.
 */
const state = {
  protocol: 'REST',
  samples: [],
  pendingDeleteId: null,
};

/**
 * Referencias cacheadas a elementos del DOM.
 */
const dom = {
  btnModeRest: document.getElementById('btn-mode-rest'),
  btnModeGraphql: document.getElementById('btn-mode-graphql'),
  btnNewSample: document.getElementById('btn-new-sample'),
  filterSearch: document.getElementById('filter-search'),
  filterStatus: document.getElementById('filter-status'),
  filterSector: document.getElementById('filter-sector'),
  filterProperty: document.getElementById('filter-property'),
  btnApplyFilters: document.getElementById('btn-apply-filters'),
  btnResetFilters: document.getElementById('btn-reset-filters'),
  samplesGrid: document.getElementById('samples-grid'),
  emptyState: document.getElementById('empty-state'),
  statTotal: document.getElementById('stat-total'),
  statQuarantined: document.getElementById('stat-quarantined'),
  statScanning: document.getElementById('stat-scanning'),
  statCataloged: document.getElementById('stat-cataloged'),
  inspectorProtocol: document.getElementById('inspector-protocol'),
  inspectorMeta: document.getElementById('inspector-meta'),
  inspectorOutput: document.getElementById('inspector-output'),
  sampleModal: document.getElementById('sample-modal'),
  modalTitle: document.getElementById('modal-title'),
  btnCloseModal: document.getElementById('btn-close-modal'),
  btnCancelModal: document.getElementById('btn-cancel-modal'),
  sampleForm: document.getElementById('sample-form'),
  fieldId: document.getElementById('field-id'),
  fieldTitle: document.getElementById('field-title'),
  fieldDescription: document.getElementById('field-description'),
  fieldStatus: document.getElementById('field-status'),
  fieldSector: document.getElementById('field-sector'),
  fieldDate: document.getElementById('field-date'),
  formError: document.getElementById('form-error'),
  deleteModal: document.getElementById('delete-modal'),
  deleteMessage: document.getElementById('delete-modal-message'),
  btnCloseDelete: document.getElementById('btn-close-delete'),
  btnCancelDelete: document.getElementById('btn-cancel-delete'),
  btnConfirmDelete: document.getElementById('btn-confirm-delete'),
  toast: document.getElementById('toast'),
};

/**
 * Normaliza una muestra proveniente de GraphQL a los valores legibles del dominio.
 *
 * @param {object} sample Muestra devuelta por el servidor GraphQL.
 * @returns {object} Muestra normalizada para la interfaz.
 */
function normalizeGraphqlSample(sample) {
  return {
    ...sample,
    status: GQL_TO_STATUS[sample.status] || sample.status,
    sector: GQL_TO_SECTOR[sample.sector] || sample.sector,
    properties: (sample.properties || []).map((p) => GQL_TO_PROPERTY[p] || p),
  };
}

/**
 * Muestra una notificación temporal en pantalla sin utilizar diálogos nativos bloqueantes.
 *
 * @param {string} message Texto a mostrar en la notificación.
 * @returns {void}
 */
function showToast(message) {
  dom.toast.textContent = message;
  dom.toast.classList.remove('hidden');
  window.clearTimeout(showToast.timerId);
  showToast.timerId = window.setTimeout(() => {
    dom.toast.classList.add('hidden');
  }, 3200);
}

/**
 * Actualiza el panel inspector con el detalle de la última llamada a la API.
 *
 * @param {string} summary Resumen de método y ruta ejecutada.
 * @param {unknown} payload Respuesta devuelta por el servidor.
 * @returns {void}
 */
function updateInspector(summary, payload) {
  dom.inspectorProtocol.textContent = state.protocol;
  dom.inspectorMeta.textContent = summary;
  dom.inspectorOutput.textContent = JSON.stringify(payload, null, 2);
}

/**
 * Ejecuta una operación contra la API REST (`/api/samples`).
 *
 * @param {string} path Ruta relativa del endpoint REST.
 * @param {RequestInit} [options] Opciones de fetch (método, cuerpo, cabeceras).
 * @param {boolean} [updateMonitor=true] Indica si debe actualizar el Monitor de Tráfico API.
 * @returns {Promise<any>} Campo `data` de la respuesta REST.
 */
async function requestRest(path, options = {}, updateMonitor = true) {
  const method = options.method || 'GET';
  const response = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(options.headers || {}),
    },
  });

  const body = await response.json();
  if (updateMonitor) {
    updateInspector(`${method} ${path} -> HTTP ${response.status}`, body);
  }

  if (!response.ok) {
    const msg = Array.isArray(body.message)
      ? body.message.join(', ')
      : body.message || 'Error al comunicarse con la API REST.';
    throw new Error(msg);
  }

  return body.data;
}

/**
 * Ejecuta una consulta o mutación contra la API GraphQL (`/graphql`).
 *
 * @param {string} query Documento GraphQL (query o mutation).
 * @param {Record<string, unknown>} [variables] Variables tipadas de la operación.
 * @param {string} operationLabel Nombre legible para el monitor de tráfico.
 * @param {boolean} [updateMonitor=true] Indica si debe actualizar el Monitor de Tráfico API.
 * @returns {Promise<any>} Objeto `data` devuelto por Apollo Server.
 */
async function requestGraphql(query, variables, operationLabel, updateMonitor = true) {
  const response = await fetch('/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ query, variables }),
  });

  const body = await response.json();
  if (updateMonitor) {
    updateInspector(`POST /graphql (${operationLabel}) -> HTTP ${response.status}`, body);
  }

  if (!response.ok || (body.errors && body.errors.length > 0)) {
    const msg =
      body.errors?.[0]?.message || 'Error al ejecutar la operación GraphQL.';
    throw new Error(msg);
  }

  return body.data;
}

/**
 * Obtiene los valores actuales de la barra de filtros.
 *
 * @returns {{ search: string, status: string, sector: string, property: string }} Filtros activos.
 */
function getActiveFilters() {
  return {
    search: dom.filterSearch.value.trim(),
    status: dom.filterStatus.value,
    sector: dom.filterSector.value,
    property: dom.filterProperty.value,
  };
}

/**
 * Carga las muestras desde la API activa (REST o GraphQL) aplicando los filtros seleccionados.
 *
 * @param {boolean} [preserveInspector=false] Si es true, conserva la última operación (POST/PATCH/DELETE) visible en el monitor.
 * @returns {Promise<void>}
 */
async function loadSamples(preserveInspector = false) {
  const filters = getActiveFilters();

  try {
    if (state.protocol === 'REST') {
      const params = new URLSearchParams();
      if (filters.search) params.set('search', filters.search);
      if (filters.status) params.set('status', filters.status);
      if (filters.sector) params.set('sector', filters.sector);
      if (filters.property) params.set('property', filters.property);

      const queryString = params.toString();
      const url = queryString ? `/api/samples?${queryString}` : '/api/samples';
      state.samples = await requestRest(url, {}, !preserveInspector);
    } else {
      const gqlFilter = {};
      if (filters.search) gqlFilter.search = filters.search;
      if (filters.status) gqlFilter.status = STATUS_TO_GQL[filters.status];
      if (filters.sector) gqlFilter.sector = SECTOR_TO_GQL[filters.sector];
      if (filters.property) gqlFilter.property = PROPERTY_TO_GQL[filters.property];

      const query = `
        query ListSamples($filter: FilterSampleInput) {
          samples(filter: $filter) {
            id
            title
            description
            status
            properties
            collectionDate
            sector
            createdAt
            updatedAt
          }
        }
      `;
      const variables = Object.keys(gqlFilter).length > 0 ? { filter: gqlFilter } : {};
      const data = await requestGraphql(query, variables, 'query samples', !preserveInspector);
      state.samples = (data.samples || []).map(normalizeGraphqlSample);
    }

    renderStats();
    renderSamples();
  } catch (error) {
    showToast(error.message || 'No se pudieron cargar las muestras.');
  }
}

/**
 * Actualiza las tarjetas de estadísticas superiores del catálogo.
 *
 * @returns {void}
 */
function renderStats() {
  dom.statTotal.textContent = String(state.samples.length);
  dom.statQuarantined.textContent = String(
    state.samples.filter((s) => s.status === 'Quarantined').length,
  );
  dom.statScanning.textContent = String(
    state.samples.filter((s) => s.status === 'Scanning').length,
  );
  dom.statCataloged.textContent = String(
    state.samples.filter((s) => s.status === 'Cataloged').length,
  );
}

/**
 * Construye de forma segura la tarjeta DOM de una muestra individual.
 *
 * @param {object} sample Objeto muestra del dominio.
 * @returns {HTMLElement} Elemento `<article>` listo para insertar en el grid.
 */
function createSampleCard(sample) {
  const card = document.createElement('article');
  card.className = 'sample-card';

  const header = document.createElement('div');
  header.className = 'sample-card-header';

  const titleGroup = document.createElement('div');
  const titleEl = document.createElement('h3');
  titleEl.className = 'sample-title';
  titleEl.textContent = sample.title;

  const idEl = document.createElement('span');
  idEl.className = 'sample-id';
  idEl.textContent = `ID: ${sample.id}`;

  titleGroup.appendChild(titleEl);
  titleGroup.appendChild(idEl);

  const badge = document.createElement('span');
  badge.className = `status-badge status-${sample.status}`;
  badge.textContent = sample.status;

  header.appendChild(titleGroup);
  header.appendChild(badge);

  const desc = document.createElement('p');
  desc.className = 'sample-description';
  desc.textContent = sample.description;

  const meta = document.createElement('div');
  meta.className = 'sample-meta';

  const sectorSpan = document.createElement('span');
  sectorSpan.textContent = `Sector: ${sample.sector}`;

  const dateSpan = document.createElement('span');
  const parsedDate = new Date(sample.collectionDate);
  dateSpan.textContent = `Recolección: ${
    Number.isNaN(parsedDate.getTime())
      ? sample.collectionDate
      : parsedDate.toLocaleString('es-ES')
  }`;

  meta.appendChild(sectorSpan);
  meta.appendChild(dateSpan);

  const propsContainer = document.createElement('div');
  propsContainer.className = 'properties-list';
  for (const prop of sample.properties || []) {
    const tag = document.createElement('span');
    tag.className = 'property-tag';
    tag.textContent = prop;
    propsContainer.appendChild(tag);
  }

  const actions = document.createElement('div');
  actions.className = 'sample-actions';

  const editBtn = document.createElement('button');
  editBtn.type = 'button';
  editBtn.className = 'btn btn-secondary';
  editBtn.textContent = 'Editar';
  editBtn.addEventListener('click', () => openSampleModal(sample));

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'btn btn-danger';
  deleteBtn.textContent = 'Eliminar';
  deleteBtn.addEventListener('click', () => openDeleteModal(sample));

  actions.appendChild(editBtn);
  actions.appendChild(deleteBtn);

  card.appendChild(header);
  card.appendChild(desc);
  card.appendChild(meta);
  card.appendChild(propsContainer);
  card.appendChild(actions);

  return card;
}

/**
 * Renderiza el listado completo de muestras en el contenedor principal.
 *
 * @returns {void}
 */
function renderSamples() {
  dom.samplesGrid.replaceChildren();

  if (state.samples.length === 0) {
    dom.emptyState.classList.remove('hidden');
    return;
  }

  dom.emptyState.classList.add('hidden');
  const fragment = document.createDocumentFragment();
  for (const sample of state.samples) {
    fragment.appendChild(createSampleCard(sample));
  }
  dom.samplesGrid.appendChild(fragment);
}

/**
 * Convierte una fecha ISO 8601 al formato compatible con `<input type="datetime-local">`.
 *
 * @param {string} isoString Fecha en formato ISO 8601.
 * @returns {string} Cadena `YYYY-MM-DDTHH:mm`.
 */
function toDatetimeLocalValue(isoString) {
  const date = isoString ? new Date(isoString) : new Date();
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().slice(0, 16);
  }
  const offsetMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

/**
 * Abre el modal de creación o edición de muestra.
 *
 * @param {object} [sample] Muestra existente para editar; omitir para crear una nueva.
 * @returns {void}
 */
function openSampleModal(sample) {
  dom.formError.classList.add('hidden');
  dom.formError.textContent = '';

  const checkboxes = dom.sampleForm.querySelectorAll('input[name="properties"]');
  checkboxes.forEach((cb) => {
    cb.checked = false;
  });

  if (sample) {
    dom.modalTitle.textContent = 'Editar Muestra Planetaria';
    dom.fieldId.value = sample.id;
    dom.fieldTitle.value = sample.title;
    dom.fieldDescription.value = sample.description;
    dom.fieldStatus.value = sample.status;
    dom.fieldSector.value = sample.sector;
    dom.fieldDate.value = toDatetimeLocalValue(sample.collectionDate);
    checkboxes.forEach((cb) => {
      cb.checked = (sample.properties || []).includes(cb.value);
    });
  } else {
    dom.modalTitle.textContent = 'Nueva Muestra Planetaria';
    dom.fieldId.value = '';
    dom.fieldTitle.value = '';
    dom.fieldDescription.value = '';
    dom.fieldStatus.value = 'Quarantined';
    dom.fieldSector.value = 'Cráter Norte';
    dom.fieldDate.value = toDatetimeLocalValue(new Date().toISOString());
  }

  dom.sampleModal.classList.remove('hidden');
  dom.fieldTitle.focus();
}

/**
 * Cierra el modal de formulario de muestra.
 *
 * @returns {void}
 */
function closeSampleModal() {
  dom.sampleModal.classList.add('hidden');
}

/**
 * Abre el modal de confirmación para eliminar una muestra.
 *
 * @param {object} sample Muestra seleccionada para eliminar.
 * @returns {void}
 */
function openDeleteModal(sample) {
  state.pendingDeleteId = sample.id;
  dom.deleteMessage.textContent = `¿Deseas eliminar permanentemente la muestra "${sample.title}" mediante ${state.protocol}?`;
  dom.deleteModal.classList.remove('hidden');
}

/**
 * Cierra el modal de confirmación de eliminación.
 *
 * @returns {void}
 */
function closeDeleteModal() {
  state.pendingDeleteId = null;
  dom.deleteModal.classList.add('hidden');
}

/**
 * Procesa el envío del formulario para crear o actualizar una muestra.
 *
 * @param {SubmitEvent} event Evento de envío del formulario.
 * @returns {Promise<void>}
 */
async function handleFormSubmit(event) {
  event.preventDefault();
  dom.formError.classList.add('hidden');

  const id = dom.fieldId.value.trim();
  const title = dom.fieldTitle.value.trim();
  const description = dom.fieldDescription.value.trim();
  const status = dom.fieldStatus.value;
  const sector = dom.fieldSector.value;
  const rawDate = dom.fieldDate.value;
  const properties = Array.from(
    dom.sampleForm.querySelectorAll('input[name="properties"]:checked'),
  ).map((el) => el.value);

  if (title.length < 3 || description.length < 5 || !rawDate || properties.length === 0) {
    dom.formError.textContent =
      'Completa todos los campos obligatorios (título >= 3 chars, descripción >= 5 chars, fecha y al menos una propiedad).';
    dom.formError.classList.remove('hidden');
    return;
  }

  const collectionDate = new Date(rawDate).toISOString();
  const restPayload = {
    title,
    description,
    status,
    properties,
    collectionDate,
    sector,
  };

  try {
    if (state.protocol === 'REST') {
      if (id) {
        await requestRest(`/api/samples/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: JSON.stringify(restPayload),
        });
        showToast('Muestra actualizada vía REST.');
      } else {
        await requestRest('/api/samples', {
          method: 'POST',
          body: JSON.stringify(restPayload),
        });
        showToast('Muestra creada vía REST.');
      }
    } else {
      const gqlInput = {
        title,
        description,
        status: STATUS_TO_GQL[status],
        properties: properties.map((p) => PROPERTY_TO_GQL[p]),
        collectionDate,
        sector: SECTOR_TO_GQL[sector],
      };

      if (id) {
        const mutation = `
          mutation UpdateSample($id: ID!, $input: UpdateSampleInput!) {
            updateSample(id: $id, input: $input) {
              id
              title
              status
              sector
            }
          }
        `;
        await requestGraphql(mutation, { id, input: gqlInput }, 'mutation updateSample');
        showToast('Muestra actualizada vía GraphQL.');
      } else {
        const mutation = `
          mutation CreateSample($input: CreateSampleInput!) {
            createSample(input: $input) {
              id
              title
              status
              sector
            }
          }
        `;
        await requestGraphql(mutation, { input: gqlInput }, 'mutation createSample');
        showToast('Muestra creada vía GraphQL.');
      }
    }

    closeSampleModal();
    await loadSamples(true);
  } catch (error) {
    dom.formError.textContent = error.message || 'No se pudo guardar la muestra.';
    dom.formError.classList.remove('hidden');
  }
}

/**
 * Confirma y ejecuta la eliminación de la muestra seleccionada.
 *
 * @returns {Promise<void>}
 */
async function handleConfirmDelete() {
  const id = state.pendingDeleteId;
  if (!id) return;

  try {
    if (state.protocol === 'REST') {
      await requestRest(`/api/samples/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      showToast('Muestra eliminada vía REST.');
    } else {
      const mutation = `
        mutation DeleteSample($id: ID!) {
          deleteSample(id: $id)
        }
      `;
      await requestGraphql(mutation, { id }, 'mutation deleteSample');
      showToast('Muestra eliminada vía GraphQL.');
    }

    closeDeleteModal();
    await loadSamples(true);
  } catch (error) {
    showToast(error.message || 'No se pudo eliminar la muestra.');
  }
}

/**
 * Cambia el protocolo activo entre REST y GraphQL y recarga el catálogo.
 *
 * @param {'REST' | 'GRAPHQL'} nextProtocol Protocolo a activar.
 * @returns {void}
 */
function setProtocol(nextProtocol) {
  state.protocol = nextProtocol;
  const isRest = nextProtocol === 'REST';

  dom.btnModeRest.classList.toggle('active', isRest);
  dom.btnModeRest.setAttribute('aria-pressed', String(isRest));
  dom.btnModeGraphql.classList.toggle('active', !isRest);
  dom.btnModeGraphql.setAttribute('aria-pressed', String(!isRest));
  dom.inspectorProtocol.textContent = nextProtocol;

  loadSamples();
}

/**
 * Registra todos los listeners de eventos e inicializa la carga de datos.
 *
 * @returns {void}
 */
function init() {
  dom.btnModeRest.addEventListener('click', () => setProtocol('REST'));
  dom.btnModeGraphql.addEventListener('click', () => setProtocol('GRAPHQL'));
  dom.btnNewSample.addEventListener('click', () => openSampleModal());

  dom.btnApplyFilters.addEventListener('click', () => loadSamples());
  dom.btnResetFilters.addEventListener('click', () => {
    dom.filterSearch.value = '';
    dom.filterStatus.value = '';
    dom.filterSector.value = '';
    dom.filterProperty.value = '';
    loadSamples();
  });

  dom.btnCloseModal.addEventListener('click', closeSampleModal);
  dom.btnCancelModal.addEventListener('click', closeSampleModal);
  dom.sampleForm.addEventListener('submit', handleFormSubmit);

  dom.btnCloseDelete.addEventListener('click', closeDeleteModal);
  dom.btnCancelDelete.addEventListener('click', closeDeleteModal);
  dom.btnConfirmDelete.addEventListener('click', handleConfirmDelete);

  loadSamples();
}

init();
