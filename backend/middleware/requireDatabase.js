export function requireDatabase(_request, response, next) {
  if (!process.env.DATABASE_URL?.trim()) {
    return response.status(503).json({
      error: 'Database is not configured. Set DATABASE_URL in backend/.env.',
    });
  }

  return next();
}
