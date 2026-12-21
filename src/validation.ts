import type { EntitySchema } from './schema';

export interface ValidationResult {
  ok: boolean;
  errors: string[];
}

/**
 * Validates an input object against an entity schema.
 * - required: missing, null or blank strings fail
 * - string: type, min/max length and enum membership
 * - number/boolean/date: type checks (date accepts Date or ISO-parsable string)
 * - unknown fields are rejected so typos never pass silently
 */
export const validate = (
  schema: EntitySchema,
  input: Record<string, unknown>
): ValidationResult => {
  const errors: string[] = [];

  for (const [name, spec] of Object.entries(schema.fields)) {
    const value = input[name];
    const isMissing =
      value === undefined ||
      value === null ||
      (typeof value === 'string' && value.trim() === '');

    if (isMissing) {
      if (spec.required) errors.push(`${name}: requerido`);
      continue;
    }

    switch (spec.type) {
      case 'string':
        if (typeof value !== 'string') {
          errors.push(`${name}: debe ser string`);
          break;
        }
        if (spec.min !== undefined && value.length < spec.min) {
          errors.push(`${name}: mínimo ${spec.min} caracteres`);
        }
        if (spec.max !== undefined && value.length > spec.max) {
          errors.push(`${name}: máximo ${spec.max} caracteres`);
        }
        if (spec.enum && !spec.enum.includes(value)) {
          errors.push(`${name}: debe ser uno de ${spec.enum.join('|')}`);
        }
        break;
      case 'number':
        if (typeof value !== 'number' || Number.isNaN(value)) {
          errors.push(`${name}: debe ser número`);
        } else {
          if (spec.min !== undefined && value < spec.min) {
            errors.push(`${name}: mínimo ${spec.min}`);
          }
          if (spec.max !== undefined && value > spec.max) {
            errors.push(`${name}: máximo ${spec.max}`);
          }
        }
        break;
      case 'boolean':
        if (typeof value !== 'boolean') {
          errors.push(`${name}: debe ser booleano`);
        }
        break;
      case 'date':
        if (!(value instanceof Date) && Number.isNaN(Date.parse(String(value)))) {
          errors.push(`${name}: fecha inválida`);
        }
        break;
    }
  }

  const known = new Set(Object.keys(schema.fields));
  for (const key of Object.keys(input)) {
    if (!known.has(key)) errors.push(`${key}: campo desconocido`);
  }

  return { ok: errors.length === 0, errors };
};
