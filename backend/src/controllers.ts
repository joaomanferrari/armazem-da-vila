import type { Request, Response } from 'express';
import { Product } from './models';
import { checkout, findOrder, listOrders, positiveInt } from './services/orders';
import { ApiError } from './middlewares/errors';

function readId(param: unknown) {
  if (typeof param !== 'string' || !/^\d+$/.test(param) || !positiveInt(Number(param)))
    throw new ApiError(400, 'Identificador inválido.');
  return Number(param);
}
export async function products(_req: Request, res: Response) {
  res.json(await Product.findAll({ order: [['name', 'ASC']] }));
}
export async function product(req: Request, res: Response) {
  const found = await Product.findByPk(readId(req.params.id));
  if (!found) throw new ApiError(404, 'Produto não encontrado.');
  res.json(found);
}
export async function createOrder(req: Request, res: Response) { res.status(201).json(await checkout(req.body)); }
export async function orders(_req: Request, res: Response) { res.json(await listOrders()); }
export async function order(req: Request, res: Response) { res.json(await findOrder(readId(req.params.id))); }
