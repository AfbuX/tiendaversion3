import { Router, Request, Response } from 'express';
import pool from '../db';

const router = Router();

// GET /api/productos
router.get('/', async (_req: Request, res: Response) => {
  const result = await pool.query('SELECT * FROM productos ORDER BY id');
  res.json(result.rows);
});

// POST /api/productos
router.post('/', async (req: Request, res: Response) => {
  const { nombre, precio, stock } = req.body;
  const result = await pool.query(
    'INSERT INTO productos (nombre, precio, stock) VALUES ($1, $2, $3) RETURNING *',
    [nombre, precio, stock]
  );
  res.json(result.rows[0]);
});

// PUT /api/productos/:id
router.put('/:id', async (req: Request, res: Response) => {
  const { nombre, precio, stock } = req.body;
  const result = await pool.query(
    'UPDATE productos SET nombre=$1, precio=$2, stock=$3 WHERE id=$4 RETURNING *',
    [nombre, precio, stock, req.params.id]
  );
  res.json(result.rows[0]);
});

// DELETE /api/productos/:id
router.delete('/:id', async (req: Request, res: Response) => {
  await pool.query('DELETE FROM productos WHERE id=$1', [req.params.id]);
  res.json({ success: true });
});

export default router;