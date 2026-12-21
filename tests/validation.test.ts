import { describe, expect, it } from 'vitest';
import { defineSchema } from '../src/schema';
import { validate } from '../src/validation';

const vehicle = defineSchema({
  name: 'Vehicle',
  fields: {
    plate: { type: 'string', required: true, min: 5, max: 8 },
    year: { type: 'number', required: true },
    active: { type: 'boolean' },
    status: { type: 'string', enum: ['ok', 'repair'] },
    acquiredAt: { type: 'date' }
  }
});

describe('validate', () => {
  it('accepts a valid payload', () => {
    const result = validate(vehicle, {
      plate: 'ABC-123',
      year: 2020,
      active: true,
      status: 'ok',
      acquiredAt: '2026-01-01'
    });
    expect(result).toEqual({ ok: true, errors: [] });
  });

  it('reports missing required fields', () => {
    const result = validate(vehicle, {});
    expect(result.ok).toBe(false);
    expect(result.errors).toContain('plate: requerido');
    expect(result.errors).toContain('year: requerido');
  });

  it('treats blank strings as missing', () => {
    expect(validate(vehicle, { plate: '   ', year: 1 }).errors).toContain('plate: requerido');
  });

  it('checks type, length, enum and date', () => {
    const result = validate(vehicle, {
      plate: 'AB',
      year: 'x',
      status: 'nope',
      acquiredAt: 'no-date'
    });
    expect(result.errors).toContain('plate: mínimo 5 caracteres');
    expect(result.errors).toContain('year: debe ser número');
    expect(result.errors).toContain('status: debe ser uno de ok|repair');
    expect(result.errors).toContain('acquiredAt: fecha inválida');
  });

  it('rejects unknown fields', () => {
    const result = validate(vehicle, { plate: 'ABC-123', year: 2020, typo: 1 });
    expect(result.errors).toContain('typo: campo desconocido');
  });

  it('enforces numeric min/max bounds', () => {
    const money = defineSchema({
      name: 'Money',
      fields: { amountCents: { type: 'number', required: true, min: 1, max: 1000 } }
    });
    expect(validate(money, { amountCents: 1 }).ok).toBe(true);
    expect(validate(money, { amountCents: 1000 }).ok).toBe(true);
    expect(validate(money, { amountCents: 0 }).errors).toContain('amountCents: mínimo 1');
    expect(validate(money, { amountCents: -5 }).errors).toContain('amountCents: mínimo 1');
    expect(validate(money, { amountCents: 1001 }).errors).toContain('amountCents: máximo 1000');
  });
});
