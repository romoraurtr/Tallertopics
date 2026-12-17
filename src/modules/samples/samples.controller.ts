import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreateSampleDto } from './dto/create-sample.dto';
import { FilterSampleDto } from './dto/filter-sample.dto';
import { UpdateSampleDto } from './dto/update-sample.dto';
import { Sample } from './entities/sample.entity';
import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from './enums/sample.enums';
import { SamplesService } from './samples.service';

/**
 * Controlador REST para la gestión CRUD de muestras geológicas y anomalías biológicas.
 * Expone los endpoints bajo `/api/samples` completamente documentados con Swagger (OpenAPI).
 *
 * TODO(security): Esta API corresponde a un taller académico demostrativo con interfaz pública;
 * en un entorno de producción se debe proteger mediante autenticación JWT/OAuth2 y RBAC.
 */
@ApiTags('Muestras Planetarias (REST)')
@Controller('api/samples')
export class SamplesController {
  /**
   * Inicializa el controlador inyectando el servicio de muestras.
   *
   * @param {SamplesService} samplesService Servicio de dominio para gestión de muestras.
   */
  constructor(private readonly samplesService: SamplesService) {}

  /**
   * Consulta el listado de muestras planetarias con soporte para filtros opcionales.
   *
   * @param {FilterSampleDto} filter Parámetros query para filtrar por estado, sector, propiedad o texto.
   * @returns {Sample[]} Lista de muestras encontradas.
   */
  @Get()
  @ApiOperation({
    summary: 'Listar muestras planetarias',
    description:
      'Retorna todas las muestras geológicas y anomalías biológicas catalogadas, permitiendo filtrar por estado, sector, propiedad o texto.',
  })
  @ApiQuery({ name: 'status', required: false, enum: SampleStatus })
  @ApiQuery({ name: 'sector', required: false, enum: ExplorationSector })
  @ApiQuery({ name: 'property', required: false, enum: SampleProperty })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Listado de muestras obtenido exitosamente.',
    type: [Sample],
  })
  findAll(@Query() filter: FilterSampleDto): Sample[] {
    return this.samplesService.findAll(filter);
  }

  /**
   * Consulta una muestra individual mediante su identificador único UUID.
   *
   * @param {string} id Identificador UUID de la muestra.
   * @returns {Sample} Muestra correspondiente al ID solicitado.
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Obtener muestra por ID',
    description: 'Retorna el detalle completo de una muestra específica por su UUID.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador único UUID de la muestra.',
    example: '8d9c4b12-7e6a-4f93-9c11-2a3f8e4d1001',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Muestra encontrada exitosamente.',
    type: Sample,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'No se encontró ninguna muestra con el identificador proporcionado.',
  })
  findOne(@Param('id', ParseUUIDPipe) id: string): Sample {
    return this.samplesService.findOne(id);
  }

  /**
   * Registra una nueva muestra geológica o anomalía biológica en el sistema.
   *
   * @param {CreateSampleDto} createSampleDto Cuerpo JSON validado con los datos de la muestra.
   * @returns {Sample} Muestra recién creada.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Crear una nueva muestra',
    description:
      'Cataloga una nueva muestra geológica o anomalía biológica validando todos sus atributos obligatorios.',
  })
  @ApiBody({ type: CreateSampleDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Muestra creada y catalogada exitosamente.',
    type: Sample,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Error de validación en los datos enviados.',
  })
  create(@Body() createSampleDto: CreateSampleDto): Sample {
    return this.samplesService.create(createSampleDto);
  }

  /**
   * Actualiza parcialmente los atributos de una muestra existente.
   *
   * @param {string} id Identificador UUID de la muestra a modificar.
   * @param {UpdateSampleDto} updateSampleDto Campos a modificar en la muestra.
   * @returns {Sample} Muestra actualizada.
   */
  @Patch(':id')
  @ApiOperation({
    summary: 'Actualizar una muestra existente',
    description: 'Permite editar uno o más campos de una muestra previamente catalogada.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador único UUID de la muestra.',
    example: '8d9c4b12-7e6a-4f93-9c11-2a3f8e4d1001',
  })
  @ApiBody({ type: UpdateSampleDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Muestra actualizada correctamente.',
    type: Sample,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'La muestra indicada no existe.',
  })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateSampleDto: UpdateSampleDto,
  ): Sample {
    return this.samplesService.update(id, updateSampleDto);
  }

  /**
   * Elimina una muestra del catálogo mediante su identificador UUID.
   *
   * @param {string} id Identificador UUID de la muestra a eliminar.
   * @returns {{ deleted: boolean; id: string }} Resultado de la operación de eliminación.
   */
  @Delete(':id')
  @ApiOperation({
    summary: 'Eliminar una muestra',
    description: 'Elimina permanentemente una muestra geológica o anomalía biológica del catálogo.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador único UUID de la muestra.',
    example: '8d9c4b12-7e6a-4f93-9c11-2a3f8e4d1001',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Muestra eliminada correctamente.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'No se encontró ninguna muestra con el ID especificado.',
  })
  remove(@Param('id', ParseUUIDPipe) id: string): { deleted: boolean; id: string } {
    return this.samplesService.remove(id);
  }
}
