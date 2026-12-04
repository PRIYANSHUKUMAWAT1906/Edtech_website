import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../db/pool.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PASSWORD_BYTES = 72;

function getJwtSecret(response) {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret || secret.length < 32) {
    response.status(503).json({
      error: 'Authentication is not configured. Set a JWT_SECRET of at least 32 characters.',
    });
    return null;
  }

  return secret;
}

function createAccessToken(user, secret) {
  return jwt.sign({ email: user.email }, secret, {
    algorithm: 'HS256',
    subject: user.id,
    expiresIn: '1h',
  });
}

export async function register(request, response) {
  const name = typeof request.body?.name === 'string' ? request.body.name.trim() : '';
  const email =
    typeof request.body?.email === 'string' ? request.body.email.trim().toLowerCase() : '';
  const password = typeof request.body?.password === 'string' ? request.body.password : '';

  if (
    name.length < 2 ||
    name.length > 100 ||
    !EMAIL_PATTERN.test(email) ||
    email.length > 254 ||
    password.length < 8 ||
    Buffer.byteLength(password, 'utf8') > MAX_PASSWORD_BYTES
  ) {
    return response.status(400).json({
      error: 'Provide a name (2–100 characters), valid email, and password (8–72 UTF-8 bytes).',
    });
  }

  const secret = getJwtSecret(response);
  if (!secret) return;

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, role, created_at`,
      [name, email, passwordHash],
    );
    const user = rows[0];
    return response.status(201).json({
      user,
      token: createAccessToken(user, secret),
    });
  } catch (error) {
    if (error?.code === '23505') {
      return response.status(409).json({ error: 'An account with that email already exists.' });
    }

    console.error('User registration failed:', error instanceof Error ? error.name : 'Unknown error');
    return response.status(500).json({ error: 'Could not create the account. Please try again.' });
  }
}

export async function login(request, response) {
  const email =
    typeof request.body?.email === 'string' ? request.body.email.trim().toLowerCase() : '';
  const password = typeof request.body?.password === 'string' ? request.body.password : '';

  if (
    !EMAIL_PATTERN.test(email) ||
    email.length > 254 ||
    !password ||
    Buffer.byteLength(password, 'utf8') > MAX_PASSWORD_BYTES
  ) {
    return response.status(400).json({ error: 'Provide a valid email and password.' });
  }

  const secret = getJwtSecret(response);
  if (!secret) return;

  try {
    const { rows } = await pool.query(
      `SELECT id, name, email, role, password_hash, created_at
       FROM users
       WHERE email = $1`,
      [email],
    );
    const user = rows[0];
    const passwordMatches = user ? await bcrypt.compare(password, user.password_hash) : false;

    if (!passwordMatches) {
      return response.status(401).json({ error: 'Email or password is incorrect.' });
    }

    const { password_hash: _passwordHash, ...safeUser } = user;
    return response.json({
      user: safeUser,
      token: createAccessToken(safeUser, secret),
    });
  } catch (error) {
    console.error('User login failed:', error instanceof Error ? error.name : 'Unknown error');
    return response.status(500).json({ error: 'Could not sign in. Please try again.' });
  }
}

export async function getCurrentUser(request, response) {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, email, role, created_at
       FROM users
       WHERE id = $1`,
      [request.user.id],
    );

    if (!rows[0]) {
      return response.status(404).json({ error: 'User account not found.' });
    }

    return response.json({ user: rows[0] });
  } catch (error) {
    console.error('Current user lookup failed:', error instanceof Error ? error.name : 'Unknown error');
    return response.status(500).json({ error: 'Could not load the account. Please try again.' });
  }
}
