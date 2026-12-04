import jwt from 'jsonwebtoken';

export function requireAuth(request, response, next) {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret || secret.length < 32) {
    return response.status(503).json({
      error: 'Authentication is not configured. Set a JWT_SECRET of at least 32 characters.',
    });
  }

  const authorization = request.get('authorization') || '';
  const [scheme, token] = authorization.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return response.status(401).json({ error: 'A valid bearer token is required.' });
  }

  try {
    const claims = jwt.verify(token, secret, { algorithms: ['HS256'] });
    if (
      typeof claims === 'string' ||
      typeof claims.sub !== 'string' ||
      typeof claims.email !== 'string'
    ) {
      return response.status(401).json({ error: 'The access token is invalid.' });
    }

    request.user = { id: claims.sub, email: claims.email };
    return next();
  } catch {
    return response.status(401).json({ error: 'The access token is invalid or expired.' });
  }
}
