import type { EntitySchema } from './schema';

/**
 * Small deterministic PRNG (mulberry32). Fixtures must be reproducible:
 * the same seed always yields the same record.
 */
export const createRng = (seed: number): (() => number) => {
  let state = seed >>> 0;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Builds a valid fixture for the required fields of a schema. */
export const buildFixture = (
  schema: EntitySchema,
  seed = 42
): Record<string, unknown> => {
  const rng = createRng(seed);
  const fixture: Record<string, unknown> = {};

  for (const [name, spec] of Object.entries(schema.fields)) {
    if (!spec.required) continue;
    switch (spec.type) {
      case 'string':
        fixture[name] = spec.enum
          ? spec.enum[Math.floor(rng() * spec.enum.length)]
          : `${name}-${Math.floor(rng() * 1000)}`;
        break;
      case 'number':
        fixture[name] = Math.round(rng() * 1000) / 10;
        break;
      case 'boolean':
        fixture[name] = rng() > 0.5;
        break;
      case 'date':
        fixture[name] = new Date(Date.UTC(2026, 0, 1 + Math.floor(rng() * 300)))
          .toISOString()
          .slice(0, 10);
        break;
    }
  }

  return fixture;
};
