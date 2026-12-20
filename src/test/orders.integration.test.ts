import { describe, expect, it } from 'vitest';

// Opt-in live check: supply a temporary owner-created product with stock=0,
// price=1200, sizes=['M'], colors=['Noir']; remove its orders afterwards.
const productId = process.env['ARHA_TEST_PRODUCT_ID'];
const base = process.env['VITE_SUPABASE_URL'];
const key = process.env['VITE_SUPABASE_PUBLISHABLE_KEY'];
const shopId = '57fddf6b-ac15-4803-946e-c61b72519a64';

async function insert(table: string, row: Record<string, unknown>) {
  return fetch(`${base}/rest/v1/${table}`, {
    method: 'POST',
    headers: { apikey: key!, 'Content-Type': 'application/json' },
    body: JSON.stringify(row),
  });
}

async function orderItem(changes: Record<string, unknown> = {}) {
  const orderId = crypto.randomUUID();
  const order = await insert('orders', {
    id: orderId, shop_id: shopId, order_number: `ARHA-VERIFY-${orderId}`,
    customer_name: 'Vérification technique', customer_phone: '70000000',
    delivery_method: 'retrait', subtotal: 3600, total: 3600, delivery_fee: 0,
  });
  expect(order.ok).toBe(true);
  return insert('order_items', {
    order_id: orderId, product_id: productId, quantity: 3,
    product_name: 'Vérification temporaire', unit_price: 1200,
    size: 'M', color: 'Noir', ...changes,
  });
}

describe.skipIf(!productId || !base || !key)('Live anonymous order protections', () => {
  it('accepts three units at zero historical stock', async () => {
    expect((await orderItem()).ok).toBe(true);
  });
  it('still rejects a changed price', async () => {
    const response = await orderItem({ unit_price: 1 });
    expect(response.ok).toBe(false);
    expect(await response.text()).toContain('prix');
  });
  it('still rejects a missing required size', async () => {
    const response = await orderItem({ size: null });
    expect(response.ok).toBe(false);
    expect(await response.text()).toContain('taille');
  });
  it('still rejects an invalid colour', async () => {
    const response = await orderItem({ color: 'Rouge' });
    expect(response.ok).toBe(false);
    expect(await response.text()).toContain('couleur');
  });
});
