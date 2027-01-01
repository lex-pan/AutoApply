import { describe, expect, it } from 'vitest';
import { err, ok, type Result } from './result';

describe('Result', () => {
  it('wraps a success value', () => {
    const result = ok(42);

    expect(result).toEqual({ ok: true, value: 42 });
    if (!result.ok) throw new Error('expected success');
    expect(result.value).toBe(42);
  });

  it('wraps an error', () => {
    const result = err({ code: 'FAILED' });

    expect(result).toEqual({ ok: false, error: { code: 'FAILED' } });
    if (result.ok) throw new Error('expected failure');
    expect(result.error.code).toBe('FAILED');
  });

  it('narrows on the ok discriminant', () => {
    const result: Result<string, number> = ok('saved');

    if (result.ok) {
      expect(typeof result.value).toBe('string');
    } else {
      expect(typeof result.error).toBe('number');
    }
  });
});
