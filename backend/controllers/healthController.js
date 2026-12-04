import { pool } from '../db/pool.js';

export function getHealth(_request, response) {
  if (!process.env.DATABASE_URL?.trim()) {
    return response.status(503).json({
      status: 'unavailable',
      service: 'techmantra-api',
      database: 'not_configured',
    });
  }

  return pool
    .query('SELECT 1')
    .then(() =>
      response.json({
        status: 'ok',
        service: 'techmantra-api',
        database: 'connected',
      }),
    )
    .catch((error) => {
      console.error(
        'Database health check failed:',
        error instanceof Error ? error.name : 'Unknown error',
      );
      return response.status(503).json({
        status: 'unavailable',
        service: 'techmantra-api',
        database: 'disconnected',
      });
    });
}
