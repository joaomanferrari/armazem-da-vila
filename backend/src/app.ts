import express from 'express';
import * as controllers from './controllers';
import { db } from './models';
import { errors } from './middlewares/errors';
export const app = express();
app.use(express.json({ limit: '64kb' }));
app.get('/health', async (_req, res) => {
  await db.authenticate();
  res.json({ status: 'ok' });
});
app.get('/api/products', controllers.products);
app.get('/api/products/:id', controllers.product);
app.get('/api/orders', controllers.orders);
app.get('/api/orders/:id', controllers.order);
app.post('/api/orders', controllers.createOrder);
app.use((_req, res) => { res.status(404).json({ error: 'Rota não encontrada.' }); });
app.use(errors);
