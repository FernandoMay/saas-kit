import { describe, expect, it } from 'vitest';
import { buildFixture, createRng } from '../src/fixtures';
import { defineSchema } from '../src/schema';
import { validate } from '../src/validation';

const schema = defineSchema({
  name: 'Trip',
  fields: {
    driver: { type: 'string', required: true },
    km: { type: 'number', required: true },
    active: { type: 'boolean', required: true },
    date: { type: 'date', required: true },
    kind: { type: 'string', required: true, enum: ['local', 'long'] },
    note: { type: 'string' }
  }
});

describe('fixtures', () => {
  it('is deterministic for the same seed', () => {
    expect(buildFixture(schema, 7)).toEqual(buildFixture(schema, 7));
  });

  it('changes with the seed', () => {
    expect(buildFixture(schema, 7)).not.toEqual(buildFixture(schema, 8));
  });

  it('fills required fields and produces a valid record', () => {
    const fixture = buildFixture(schema);
    expect(Object.keys(fixture)).toHaveLength(5); // note is optional
    expect(validate(schema, fixture).ok).toBe(true);
  });

  it('rng stays in [0, 1)', () => {
    const rng = createRng(1);
    for (let i = 0; i < 100; i++) {
      const value = rng();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});
