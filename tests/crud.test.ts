import { describe, expect, it } from 'vitest';
import { createInMemoryRepository, makeCrud } from '../src/crud';
import { defineSchema } from '../src/schema';

interface Part {
  id: string;
  name: string;
  stock: number;
}

const schema = defineSchema({
  name: 'Part',
  fields: {
    name: { type: 'string', required: true, min: 3 },
    stock: { type: 'number', required: true }
  }
});

const setup = () => {
  let counter = 0;
  const repo = createInMemoryRepository<Part>(() => `part-${++counter}`);
  return makeCrud<Part>(schema, repo);
};

describe('makeCrud', () => {
  it('creates a valid entity with a generated id', async () => {
    const crud = setup();
    const result = await crud.create({ name: 'Bomba', stock: 3 });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.item.id).toBe('part-1');
      expect(result.item.name).toBe('Bomba');
    }
  });

  it('rejects invalid input without storing it', async () => {
    const crud = setup();
    const result = await crud.create({ name: 'ab', stock: 'many' });
    expect(result.ok).toBe(false);
    expect(await crud.list()).toHaveLength(0);
  });

  it('updates validating the merged entity', async () => {
    const crud = setup();
    await crud.create({ name: 'Bomba', stock: 3 });
    const bad = await crud.update('part-1', { stock: 'x' });
    expect(bad.ok).toBe(false);
    const good = await crud.update('part-1', { stock: 7 });
    expect(good.ok && good.item.stock).toBe(7);
  });

  it('returns not-found errors and removes entities', async () => {
    const crud = setup();
    expect((await crud.update('nope', { stock: 1 })).ok).toBe(false);
    await crud.create({ name: 'Bomba', stock: 3 });
    expect(await crud.remove('part-1')).toBe(true);
    expect(await crud.get('part-1')).toBeUndefined();
  });
});
