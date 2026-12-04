import type { ErrorRequestHandler } from 'express';

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  const status = error?.code === 'LIMIT_FILE_SIZE'
    ? 413
    : error?.name === 'MulterError'
      ? 400
    : typeof error?.status === 'number'
      ? error.status
      : 500;
  if (status >= 500) console.error(error);
  res.status(status).json({ error: status >= 500 ? 'Internal server error' : (error.message || 'Request was rejected') });
};
