import { describe, expect, it } from 'vitest';
import { calculateFine } from './fine-calculator.js';

describe('calculateFine', () => {
  const dueDate = new Date('2026-01-15T12:00:00.000Z');

  it('charges no fine for an on-time return', () => {
    expect(calculateFine(dueDate, dueDate, 2.5)).toBe(0);
  });

  it('charges one daily rate for a return one day late', () => {
    const returnDate = new Date('2026-01-16T12:00:00.000Z');
    expect(calculateFine(dueDate, returnDate, 2.5)).toBe(2.5);
  });
});
