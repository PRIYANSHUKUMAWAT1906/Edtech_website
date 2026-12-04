import { pool } from '../db/pool.js';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_ORDER_TOTAL_PAISE = 1000000000;

export async function createOrder(request, response) {
  const { items } = request.body ?? {};

  if (
    !Array.isArray(items) ||
    items.length === 0 ||
    items.length > 20 ||
    items.some(
      (item) =>
        !item ||
        typeof item !== 'object' ||
        typeof item.productId !== 'string' ||
        !UUID_PATTERN.test(item.productId) ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 10,
    )
  ) {
    return response.status(400).json({
      error: 'Provide 1–20 order items with a valid productId and quantity from 1 to 10.',
    });
  }

  const quantities = new Map();
  for (const item of items) {
    const productId = item.productId.toLowerCase();
    quantities.set(productId, (quantities.get(productId) || 0) + item.quantity);
  }
  if ([...quantities.values()].some((quantity) => quantity > 10)) {
    return response.status(400).json({ error: 'Each product quantity cannot exceed 10.' });
  }

  let client;
  try {
    client = await pool.connect();
    await client.query('BEGIN');
    const productIds = [...quantities.keys()];
    const { rows: products } = await client.query(
      `SELECT id, name, price_paise
       FROM products
       WHERE id = ANY($1::uuid[]) AND active = TRUE
       FOR SHARE`,
      [productIds],
    );

    if (products.length !== productIds.length) {
      await client.query('ROLLBACK');
      return response.status(400).json({ error: 'One or more products are unavailable.' });
    }

    const totalPaise = products.reduce((total, product) => {
      const lineTotal = Number(product.price_paise) * quantities.get(product.id);
      if (!Number.isSafeInteger(lineTotal) || total + lineTotal > MAX_ORDER_TOTAL_PAISE) {
        return MAX_ORDER_TOTAL_PAISE + 1;
      }
      return total + lineTotal;
    }, 0);

    if (!Number.isSafeInteger(totalPaise) || totalPaise > MAX_ORDER_TOTAL_PAISE) {
      await client.query('ROLLBACK');
      return response.status(400).json({ error: 'The order total exceeds the allowed limit.' });
    }

    const { rows: orderRows } = await client.query(
      `INSERT INTO orders (user_id, total_paise)
       VALUES ($1, $2)
       RETURNING id, status, currency, total_paise, created_at`,
      [request.user.id, totalPaise],
    );
    const order = orderRows[0];

    for (const product of products) {
      const quantity = quantities.get(product.id);
      const unitPricePaise = Number(product.price_paise);
      await client.query(
        `INSERT INTO order_items
           (order_id, product_id, product_name, unit_price_paise, quantity, line_total_paise)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [order.id, product.id, product.name, unitPricePaise, quantity, unitPricePaise * quantity],
      );
    }

    await client.query('COMMIT');
    return response.status(201).json({
      order: {
        ...order,
        items: products.map((product) => {
          const quantity = quantities.get(product.id);
          const unitPricePaise = Number(product.price_paise);
          return {
            product_id: product.id,
            product_name: product.name,
            unit_price_paise: unitPricePaise,
            quantity,
            line_total_paise: unitPricePaise * quantity,
          };
        }),
      },
    });
  } catch (error) {
    if (client) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        console.error(
          'Order transaction rollback failed:',
          rollbackError instanceof Error ? rollbackError.name : 'Unknown error',
        );
      }
    }
    console.error('Order creation failed:', error instanceof Error ? error.name : 'Unknown error');
    return response.status(500).json({ error: 'Could not create the order. Please try again.' });
  } finally {
    client?.release();
  }
}

export async function listUserOrders(request, response) {
  try {
    const { rows } = await pool.query(
      `SELECT o.id, o.status, o.currency, o.total_paise, o.created_at, o.updated_at,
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
       LEFT JOIN order_items oi ON oi.order_id = o.id
       WHERE o.user_id = $1
       GROUP BY o.id
       ORDER BY o.created_at DESC`,
      [request.user.id],
    );
    return response.json({ orders: rows });
  } catch (error) {
    console.error('Order listing failed:', error instanceof Error ? error.name : 'Unknown error');
    return response.status(500).json({ error: 'Could not load orders. Please try again.' });
  }
}

export async function getUserOrder(request, response) {
  if (!UUID_PATTERN.test(request.params.id)) {
    return response.status(404).json({ error: 'Order not found.' });
  }

  try {
    const { rows } = await pool.query(
      `SELECT o.id, o.status, o.currency, o.total_paise, o.created_at, o.updated_at,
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
       LEFT JOIN order_items oi ON oi.order_id = o.id
       WHERE o.id = $1 AND o.user_id = $2
       GROUP BY o.id`,
      [request.params.id, request.user.id],
    );

    if (!rows[0]) {
      return response.status(404).json({ error: 'Order not found.' });
    }

    return response.json({ order: rows[0] });
  } catch (error) {
    console.error('Order lookup failed:', error instanceof Error ? error.name : 'Unknown error');
    return response.status(500).json({ error: 'Could not load the order. Please try again.' });
  }
}
