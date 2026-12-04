import { pool } from '../db/pool.js';

export async function requireAdmin(request, response, next) {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, email, role, created_at
       FROM users
       WHERE id = $1`,
      [request.user.id],
    );
    const profile = rows[0];

    if (!profile) {
      return response.status(401).json({ error: 'The account for this token no longer exists.' });
    }

    if (profile.role !== 'admin') {
      return response.status(403).json({ error: 'Administrator access is required.' });
    }

    request.adminProfile = profile;
    return next();
  } catch (error) {
    console.error(
      'Administrator authorization failed:',
      error instanceof Error ? error.name : 'Unknown error',
    );
    return response.status(503).json({ error: 'Could not verify administrator access.' });
  }
}
