import { describe, expect, it } from 'vitest';
import { canOrderProduct, isProductCategory } from './categories';

describe('Arha catalogue rules', () => {
  it('allows an available article even at zero stock', () => {
    expect(canOrderProduct({ is_available: true, stock: 0 })).toBe(true);
  });
  it('does not limit ordering based on historical stock', () => {
    expect(canOrderProduct({ is_available: true, stock: -1 })).toBe(true);
  });
  it('preserves manual unavailability', () => {
    expect(canOrderProduct({ is_available: false, stock: 20 })).toBe(false);
  });
  it('accepts the four chosen categories, not arbitrary categories', () => {
    for (const category of ['Sandales', 'Montres', 'Vêtements', 'Accessoires']) expect(isProductCategory(category)).toBe(true);
    expect(isProductCategory('Cheville et hanche')).toBe(false);
    expect(isProductCategory('')).toBe(false);
  });
});
