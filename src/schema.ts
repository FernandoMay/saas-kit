export type FieldType = 'string' | 'number' | 'boolean' | 'date';

export interface FieldSpec {
  type: FieldType;
  required?: boolean;
  /** Longitud mínima (string) o valor mínimo (number) */
  min?: number;
  /** Longitud máxima (string) o valor máximo (number) */
  max?: number;
  /** Valores permitidos (string) */
  enum?: readonly string[];
}

export interface EntitySchema {
  name: string;
  fields: Record<string, FieldSpec>;
}

/** Identity helper that gives type inference when defining schemas. */
export const defineSchema = (schema: EntitySchema): EntitySchema => schema;
