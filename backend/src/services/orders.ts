import type { Transaction } from 'sequelize';
import { db, Order, OrderItem, Product } from '../models';
import { ApiError } from '../middlewares/errors';
const maxInt = 2147483647;
export function positiveInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 && value <= maxInt;
}
function readItems(body: unknown) {
  if (!body || typeof body !== 'object' || !('items' in body) || !Array.isArray(body.items) || !body.items.length)
    throw new ApiError(400, 'Adicione pelo menos um produto.');
  const quantities = new Map<number, number>();
  for (const item of body.items) {
    if (!item || !positiveInt(item.productId) || !positiveInt(item.quantity))
      throw new ApiError(400, 'Produto e quantidade devem ser inteiros positivos.');
    if (quantities.has(item.productId)) throw new ApiError(400, 'Produto repetido no carrinho.');
    quantities.set(item.productId, item.quantity);
  }
  return quantities;
}
const include = [{ model: OrderItem, as: 'items', include: [{ model: Product, as: 'product', attributes: ['id', 'name'] }] }];
export function listOrders() {
  return Order.findAll({ include, order: [['purchasedAt', 'DESC'], ['id', 'DESC']] });
}
export async function findOrder(id: number, transaction?: Transaction) {
  const order = await Order.findByPk(id, { include, transaction });
  if (!order) throw new ApiError(404, 'Compra não encontrada.');
  return order;
}
export async function checkout(body: unknown) {
  const quantities = readItems(body);
  return db.transaction(async transaction => {
    // A ordem por chave primária independe da ordem dos itens no carrinho.
    const products = await Product.findAll({ where: { id: [...quantities.keys()] }, order: [['id', 'ASC']],
      transaction, lock: transaction.LOCK.UPDATE });
    if (products.length !== quantities.size) throw new ApiError(404, 'Produto não encontrado.');
    let totalCents = 0;
    const items = products.map(product => {
      const quantity = quantities.get(product.id)!;
      if (quantity > product.stock) throw new ApiError(409, 'Estoque insuficiente para ' + product.name + '. Disponível: ' + product.stock + '.');
      totalCents += quantity * product.priceCents;
      if (totalCents > maxInt) throw new ApiError(400, 'Total acima do limite por compra.');
      return { productId: product.id, quantity, unitPriceCents: product.priceCents };
    });
    const order = await Order.create({ totalCents }, { transaction });
    await OrderItem.bulkCreate(items.map(item => ({ ...item, orderId: order.id })), { transaction });
    for (const product of products) {
      await product.update({ stock: product.stock - quantities.get(product.id)! }, { transaction });
    }
    return findOrder(order.id, transaction);
  });
}
