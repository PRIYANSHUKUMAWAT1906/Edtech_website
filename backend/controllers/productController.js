import { pool } from '../db/pool.js';

export async function listProducts(_request, response) {
  try {
    const { rows } = await pool.query(
      `SELECT id, slug, name, description, price_paise, currency, created_at
       FROM products
       WHERE active = TRUE
       ORDER BY name`,
    );
    return response.json({ products: rows });
  } catch (error) {
    console.error('Product listing failed:', error instanceof Error ? error.name : 'Unknown error');
    return response.status(500).json({ error: 'Could not load products. Please try again.' });
  }
}

export async function getProduct(request, response) {
  try {
    const { rows } = await pool.query(
      `SELECT id, slug, name, description, price_paise, currency, created_at
       FROM products
       WHERE id = $1 AND active = TRUE`,
      [request.params.id],
    );

    if (!rows[0]) {
      return response.status(404).json({ error: 'Product not found.' });
    }

    return response.json({ product: rows[0] });
  } catch (error) {
    if (error?.code === '22P02') {
      return response.status(404).json({ error: 'Product not found.' });
    }
    console.error('Product lookup failed:', error instanceof Error ? error.name : 'Unknown error');
    return response.status(500).json({ error: 'Could not load the product. Please try again.' });
  }
}
