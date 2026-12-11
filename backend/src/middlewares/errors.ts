import type { ErrorRequestHandler } from 'express';
export class ApiError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}
export const errors: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof ApiError) {
    res.status(error.status).json({ error: error.message });
  } else if (error.type === 'entity.parse.failed' || error.type === 'entity.too.large') {
    res.status(400).json({ error: 'Corpo JSON inválido ou muito grande.' });
  } else {
    console.error(error);
    res.status(500).json({ error: 'Falha interna ao processar a solicitação.' });
  }
};
