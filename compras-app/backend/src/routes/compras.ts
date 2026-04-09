import { Router, Request, Response } from 'express';
import pool from '../db';

const router = Router();

// GET /api/compras - Listar compras con cliente
router.get('/', async (_req: Request, res: Response) => {
  const result = await pool.query(`
    SELECT ec.id, ec.fecha, ec.total,
           c.nombre as cliente_nombre
    FROM encabezado_compra ec
    JOIN clientes c ON ec.cliente_id = c.id
    ORDER BY ec.fecha DESC
  `);
  res.json(result.rows);
});

// GET /api/compras/:id - Detalle de una compra
router.get('/:id', async (req: Request, res: Response) => {
  const encabezado = await pool.query(
    `SELECT ec.*, c.nombre as cliente_nombre
     FROM encabezado_compra ec
     JOIN clientes c ON ec.cliente_id = c.id
     WHERE ec.id = $1`,
    [req.params.id]
  );
  const detalles = await pool.query(
    `SELECT dc.*, p.nombre as producto_nombre
     FROM detalle_compra dc
     JOIN productos p ON dc.producto_id = p.id
     WHERE dc.encabezado_id = $1`,
    [req.params.id]
  );
  res.json({ encabezado: encabezado.rows[0], detalles: detalles.rows });
});

// POST /api/compras - Crear nueva compra
// Body: { cliente_id, items: [{ producto_id, cantidad }] }
router.post('/', async (req: Request, res: Response) => {
  const { cliente_id, items } = req.body;
  const client = await pool.connect(); // Usamos transacción para garantizar consistencia

  try {
    await client.query('BEGIN');

    let total = 0;

    // 1. Verificar stock de cada producto
    for (const item of items) {
      const prod = await client.query('SELECT * FROM productos WHERE id=$1', [item.producto_id]);
      if (prod.rows.length === 0) throw new Error(`Producto ${item.producto_id} no existe`);
      if (prod.rows[0].stock < item.cantidad) {
        throw new Error(`Stock insuficiente para: ${prod.rows[0].nombre}`);
      }
      total += prod.rows[0].precio * item.cantidad;
    }

    // 2. Crear encabezado de compra
    const enc = await client.query(
      'INSERT INTO encabezado_compra (cliente_id, total) VALUES ($1, $2) RETURNING *',
      [cliente_id, total]
    );
    const encabezado_id = enc.rows[0].id;

    // 3. Insertar detalles y descontar stock
    for (const item of items) {
      const prod = await client.query('SELECT precio FROM productos WHERE id=$1', [item.producto_id]);
      await client.query(
        'INSERT INTO detalle_compra (encabezado_id, producto_id, cantidad, precio_unitario) VALUES ($1,$2,$3,$4)',
        [encabezado_id, item.producto_id, item.cantidad, prod.rows[0].precio]
      );
      // DESCONTAR STOCK
      await client.query(
        'UPDATE productos SET stock = stock - $1 WHERE id = $2',
        [item.cantidad, item.producto_id]
      );
    }

    await client.query('COMMIT');
    res.json({ success: true, compra_id: encabezado_id, total });
  } catch (err: any) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

export default router;