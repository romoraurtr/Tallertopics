import { Injectable, PipeTransform } from '@nestjs/common';

/**
 * Pipe AOP encargado de sanitizar cadenas de texto entrantes.
 * Elimina espacios sobrantes en los extremos y caracteres de control ASCII no imprimibles
 * de forma recursiva sobre objetos, arreglos y strings.
 */
@Injectable()
export class SanitizeInputPipe implements PipeTransform {
  /**
   * Transforma el valor recibido aplicando sanitización segura de texto.
   *
   * @param {unknown} value Valor de entrada proveniente del cuerpo, query o argumento GraphQL.
   * @returns {unknown} Valor sanitizado manteniendo su estructura original.
   */
  transform(value: unknown): unknown {
    return this.sanitizeValue(value);
  }

  /**
   * Sanitiza recursivamente cadenas, arreglos y objetos planos.
   *
   * @param {unknown} input Dato a sanitizar.
   * @returns {unknown} Dato limpio de caracteres de control y espacios redundantes.
   */
  private sanitizeValue(input: unknown): unknown {
    if (typeof input === 'string') {
      // Elimina caracteres de control excepto saltos de línea y tabulaciones estándar
      return input.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim();
    }

    if (Array.isArray(input)) {
      return input.map((item) => this.sanitizeValue(item));
    }

    if (input !== null && typeof input === 'object') {
      const sanitizedObject: Record<string, unknown> = {};
      for (const [key, val] of Object.entries(input)) {
        sanitizedObject[key] = this.sanitizeValue(val);
      }
      return sanitizedObject;
    }

    return input;
  }
}
