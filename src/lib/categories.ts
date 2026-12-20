export const PRODUCT_CATEGORIES = ["Sandales", "Montres", "Vêtements", "Accessoires"] as const;

export function isProductCategory(value: string): boolean {
  return PRODUCT_CATEGORIES.some((category) => category === value);
}

/** Stock is historical only; the owner can still hide an article manually. */
export function canOrderProduct(product: { is_available: boolean; stock?: number }): boolean {
  return product.is_available;
}