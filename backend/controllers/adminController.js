import { pool } from '../db/pool.js';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_PAGE_SIZE = 100;
const MAX_OFFSET = 1000000;

function getPagination(request) {
  const limit = Number(request.query.limit ?? 50);
  const offset = Number(request.query.offset ?? 0);

  if (
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > MAX_PAGE_SIZE ||
    !Number.isInteger(offset) ||
    offset < 0 ||
    offset > MAX_OFFSET
  ) {
    return null;
  }
  return { limit, offset };
}

function validateProductInput(body, partial = false) {
  const values = {};
  const has = (key) => Object.prototype.hasOwnProperty.call(body, key);

  if (!partial || has('slug')) {
    if (typeof body.slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(body.slug) || body.slug.length > 120) {
      return { error: 'slug must use lowercase letters, numbers, and single hyphens.' };
    }
    values.slug = body.slug;
  }

  if (!partial || has('name')) {
    if (typeof body.name !== 'string' || !body.name.trim() || body.name.trim().length > 180) {
      return { error: 'name is required and must be at most 180 characters.' };
    }
    values.name = body.name.trim();
  }

  if (!partial || has('description')) {
    if (
      typeof body.description !== 'string' ||
      body.description.length > 3000
    ) {
      return { error: 'description must be a string of at most 3000 characters.' };
    }
    values.description = body.description.trim();
  }

  if (!partial || has('pricePaise')) {
    if (
      !Number.isSafeInteger(body.pricePaise) ||
      body.pricePaise < 1 ||
      body.pricePaise > 1000000000
    ) {
      return { error: 'pricePaise must be a positive integer no greater than 1000000000.' };
    }
    values.price_paise = body.pricePaise;
  }

  if (has('active')) {
    if (typeof body.active !== 'boolean') {
      return { error: 'active must be a boolean.' };
    }
    values.active = body.active;
  }

  return { values };
}

export function getAdminProfile(request, response) {
  return response.json({ admin: request.adminProfile });
}

export async function listAdminProducts(_request, response) {
  try {
    const { rows } = await pool.query(
      `SELECT id, slug, name, description, price_paise, currency, active, created_at
       FROM products
       ORDER BY created_at DESC`,
    );
    return response.json({ products: rows });
  } catch (error) {
    console.error('Admin product listing failed:', error instanceof Error ? error.name : 'Unknown error');
    return response.status(500).json({ error: 'Could not load products.' });
  }
}

export async function createProduct(request, response) {
  const { values, error } = validateProductInput(request.body ?? {});
  if (error) return response.status(400).json({ error });

  try {
    const { rows } = await pool.query(
      `INSERT INTO products (slug, name, description, price_paise)
       VALUES ($1, $2, $3, $4)
       RETURNING id, slug, name, description, price_paise, currency, active, created_at`,
      [values.slug, values.name, values.description, values.price_paise],
    );
    return response.status(201).json({ product: rows[0] });
  } catch (error) {
    if (error?.code === '23505') {
      return response.status(409).json({ error: 'A product with that slug already exists.' });
    }
    console.error('Admin product creation failed:', error instanceof Error ? error.name : 'Unknown error');
    return response.status(500).json({ error: 'Could not create product.' });
  }
}

export async function updateProduct(request, response) {
  if (!UUID_PATTERN.test(request.params.id)) {
    return response.status(404).json({ error: 'Product not found.' });
  }

  const { values, error } = validateProductInput(request.body ?? {}, true);
  if (error) return response.status(400).json({ error });
  const fields = Object.entries(values);

  if (fields.length === 0) {
    return response.status(400).json({
      error: 'Provide at least one of slug, name, description, pricePaise, or active.',
    });
  }

  const assignments = fields.map(([column], index) => `${column} = $${index + 1}`);
  const parameters = fields.map(([, value]) => value);
  parameters.push(request.params.id);

  try {
    const { rows } = await pool.query(
      `UPDATE products
       SET ${assignments.join(', ')}
       WHERE id = $${parameters.length}
       RETURNING id, slug, name, description, price_paise, currency, active, created_at`,
      parameters,
    );

    if (!rows[0]) {
      return response.status(404).json({ error: 'Product not found.' });
    }
    return response.json({ product: rows[0] });
  } catch (error) {
    if (error?.code === '23505') {
      return response.status(409).json({ error: 'A product with that slug already exists.' });
    }
    console.error('Admin product update failed:', error instanceof Error ? error.name : 'Unknown error');
    return response.status(500).json({ error: 'Could not update product.' });
  }
}

export async function listAllOrders(request, response) {
  const pagination = getPagination(request);
  if (!pagination) {
    return response.status(400).json({
      error: `limit must be 1–${MAX_PAGE_SIZE}; offset must be 0–${MAX_OFFSET}.`,
    });
  }

  try {
    const { rows } = await pool.query(
      `SELECT o.id, o.status, o.currency, o.total_paise, o.created_at, o.updated_at,
         json_build_object('id', u.id, 'name', u.name, 'email', u.email) AS user,
         COALESCE(
           json_agg(json_build_object(
             'product_id', oi.product_id,
             'product_name', oi.product_name,
             'unit_price_paise', oi.unit_price_paise,
             'quantity', oi.quantity,
             'line_total_paise', oi.line_total_paise
           )) FILTER (WHERE oi.id IS NOT NULL),
           '[]'::json
         ) AS items
       FROM orders o
       JOIN users u ON u.id = o.user_id
       LEFT JOIN order_items oi ON oi.order_id = o.id
       GROUP BY o.id, u.id
       ORDER BY o.created_at DESC
       LIMIT $1 OFFSET $2`,
      [pagination.limit, pagination.offset],
    );
    return response.json({
      orders: rows,
      pagination: { ...pagination, hasMore: rows.length === pagination.limit },
    });
  } catch (error) {
    console.error('Admin order listing failed:', error instanceof Error ? error.name : 'Unknown error');
    return response.status(500).json({ error: 'Could not load orders.' });
  }
}

export async function getAnyOrder(request, response) {
  if (!UUID_PATTERN.test(request.params.id)) {
    return response.status(404).json({ error: 'Order not found.' });
  }

  try {
    const { rows } = await pool.query(
      `SELECT o.id, o.status, o.currency, o.total_paise, o.created_at, o.updated_at,
         json_build_object('id', u.id, 'name', u.name, 'email', u.email) AS user,
         COALESCE(
           json_agg(json_build_object(
             'product_id', oi.product_id,
             'product_name', oi.product_name,
             'unit_price_paise', oi.unit_price_paise,
             'quantity', oi.quantity,
             'line_total_paise', oi.line_total_paise
           )) FILTER (WHERE oi.id IS NOT NULL),
           '[]'::json
         ) AS items
       FROM orders o
       JOIN users u ON u.id = o.user_id
       LEFT JOIN order_items oi ON oi.order_id = o.id
       WHERE o.id = $1
       GROUP BY o.id, u.id`,
      [request.params.id],
    );

    if (!rows[0]) {
      return response.status(404).json({ error: 'Order not found.' });
    }
    return response.json({ order: rows[0] });
  } catch (error) {
    console.error('Admin order lookup failed:', error instanceof Error ? error.name : 'Unknown error');
    return response.status(500).json({ error: 'Could not load the order.' });
  }
}
