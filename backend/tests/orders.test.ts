import { beforeEach, after, test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from '../src/app';
import { db, Product, Order, OrderItem } from '../src/models';

if (process.env.NODE_ENV !== 'test' || new URL(process.env.DATABASE_URL!).hostname !== 'test-db')
  throw new Error('Os testes só podem usar o serviço test-db.');
beforeEach(async () => {
  await db.query('TRUNCATE order_items, orders, products RESTART IDENTITY');
  await Product.bulkCreate([{ name: 'Limão', priceCents: 10, stock: 2 }, { name: 'Laranja', priceCents: 20, stock: 1 }]);
});
after(() => db.close());
const item = (productId: number, quantity: number) => ({ productId, quantity });
const buy = (...items: unknown[]) => request(app).post('/api/orders').send({ items });
async function unchanged() {
  assert.equal(await Order.count(), 0);
  assert.equal(await OrderItem.count(), 0);
  assert.deepEqual((await Product.findAll({ order: ['id'] })).map(p => p.stock), [2, 1]);
}
test('compra exata em centavos, estoque e preço histórico', async () => {
  const res = await buy({ ...item(1, 1), unitPriceCents: 999 }, item(2, 1)).expect(201);
  assert.equal(res.body.totalCents, 30);
  assert.equal(await Order.count(), 1);
  assert.equal(await OrderItem.count(), 2);
  assert.deepEqual((await Product.findAll({ order: ['id'] })).map(p => p.stock), [1, 0]);
  await Product.update({ priceCents: 500 }, { where: { id: 1 } });
  const history = await request(app).get('/api/orders').expect(200);
  const line = history.body[0].items.find((i: {productId: number}) => i.productId === 1);
  assert.equal(line.unitPriceCents, 10);
  assert.equal(line.quantity, 1);
  const detail = await request(app).get('/api/orders/' + res.body.id).expect(200);
  assert.equal(detail.body.totalCents, 30);
});
for (const [name, items, status] of [
  ['vazio', [], 400], ['zero', [item(1, 0)], 400], ['negativa', [item(1, -1)], 400],
  ['fracionária', [item(1, 1.5)], 400], ['id inválido', [item(0, 1)], 400],
  ['inexistente', [item(1, 1), item(99, 1)], 404], ['duplicado', [item(1, 1), item(1, 1)], 400],
  ['estoque insuficiente', [item(1, 1), item(2, 2)], 409]
] as const) {
  test(name, async () => {
    const response = await buy(...items).expect(status);
    if (status === 409) assert.match(response.body.error, /Laranja/);
    await unchanged();
  });
}
test('apenas uma compra obtém a última unidade', async () => {
  const results = await Promise.all([buy(item(2, 1)), buy(item(2, 1))]);
  assert.deepEqual(results.map(r => r.status).sort(), [201, 409]);
  assert.equal((await Product.findByPk(2))?.stock, 0);
  assert.equal(await Order.count(), 1);
  assert.equal(await OrderItem.count(), 1);
});
test('falha do banco durante a segunda baixa desfaz todas as gravações', async () => {
  await db.query('ALTER TABLE products ADD CONSTRAINT falha_teste CHECK (id <> 2 OR stock > 0)');
  try {
    await buy(item(1, 1), item(2, 1)).expect(500);
    await unchanged();
  } finally {
    await db.query('ALTER TABLE products DROP CONSTRAINT falha_teste');
  }
});
