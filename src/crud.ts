import type { EntitySchema } from './schema';
import { validate } from './validation';

export interface Identifiable {
  id: string;
}

/** Storage contract: the CRUD layer never knows if it is Prisma, SQLite or memory. */
export interface Repository<T extends Identifiable> {
  create(data: Omit<T, 'id'>): Promise<T>;
  list(): Promise<T[]>;
  get(id: string): Promise<T | undefined>;
  update(id: string, data: Partial<Omit<T, 'id'>>): Promise<T | undefined>;
  remove(id: string): Promise<boolean>;
}

/** UUID when available (Node 19+, browsers) with a safe fallback for jsdom-like environments. */
const defaultIdFactory = (): string => {
  const c = globalThis.crypto as Crypto | undefined;
  if (c && typeof c.randomUUID === 'function') return c.randomUUID();
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
};

/** In-memory repository: used by tests and local demos. */
export const createInMemoryRepository = <T extends Identifiable>(
  idFactory: () => string = defaultIdFactory
): Repository<T> => {
  const items = new Map<string, T>();
  return {
    async create(data) {
      const item = { id: idFactory(), ...data } as T;
      items.set(item.id, item);
      return item;
    },
    async list() {
      return [...items.values()];
    },
    async get(id) {
      return items.get(id);
    },
    async update(id, data) {
      const current = items.get(id);
      if (!current) return undefined;
      const next = { ...current, ...data, id } as T;
      items.set(id, next);
      return next;
    },
    async remove(id) {
      return items.delete(id);
    }
  };
};

export type CrudResult<T> =
  | { ok: true; item: T }
  | { ok: false; errors: string[] };

/**
 * Generates a validated CRUD facade from a schema and a repository.
 * Update validates the merged entity, so partial updates stay consistent.
 */
export const makeCrud = <T extends Identifiable>(
  schema: EntitySchema,
  repository: Repository<T>
) => ({
  async create(input: Record<string, unknown>): Promise<CrudResult<T>> {
    const result = validate(schema, input);
    if (!result.ok) return { ok: false, errors: result.errors };
    const item = await repository.create(input as Omit<T, 'id'>);
    return { ok: true, item };
  },
  list: (): Promise<T[]> => repository.list(),
  get: (id: string): Promise<T | undefined> => repository.get(id),
  async update(id: string, input: Record<string, unknown>): Promise<CrudResult<T>> {
    const current = await repository.get(id);
    if (!current) return { ok: false, errors: [`${id}: no encontrado`] };
    // Unknown fields are rejected from the INPUT (client) only...
    const unknown = Object.keys(input).filter((key) => !(key in schema.fields));
    if (unknown.length) return { ok: false, errors: unknown.map((key) => `${key}: campo desconocido`) };
    // ...while the merged entity may carry extra persistence columns (e.g. userId).
    const { id: _ignored, ...rest } = current as Record<string, unknown>;
    const merged = { ...rest, ...input };
    const schemaFields = Object.fromEntries(
      Object.entries(merged).filter(([key]) => key in schema.fields)
    );
    const result = validate(schema, schemaFields);
    if (!result.ok) return { ok: false, errors: result.errors };
    const item = await repository.update(id, input as Partial<Omit<T, 'id'>>);
    return item ? { ok: true, item } : { ok: false, errors: [`${id}: no encontrado`] };
  },
  remove: (id: string): Promise<boolean> => repository.remove(id)
});
