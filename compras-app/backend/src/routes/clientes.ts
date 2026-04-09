import { Router, Request, Response } from 'express';
import pool from '../db';

const router = Router();

// GET /api/clientes - Listar todos
router.get('/', async (_req: Request, res: Response) => {
  const result = await pool.query('SELECT * FROM clientes ORDER BY id');
  res.json(result.rows);
});

// POST /api/clientes - Crear
router.post('/', async (req: Request, res: Response) => {
  const { nombre, email, telefono } = req.body;
  const result = await pool.query(
    'INSERT INTO clientes (nombre, email, telefono) VALUES ($1, $2, $3) RETURNING *',
    [nombre, email, telefono]
  );
  res.json(result.rows[0]);
});

// PUT /api/clientes/:id - Actualizar
router.put('/:id', async (req: Request, res: Response) => {
  const { nombre, email, telefono } = req.body;
  const result = await pool.query(
    'UPDATE clientes SET nombre=$1, email=$2, telefono=$3 WHERE id=$4 RETURNING *',
    [nombre, email, telefono, req.params.id]
  );
  res.json(result.rows[0]);
});

// DELETE /api/clientes/:id - Eliminar
router.delete('/:id', async (req: Request, res: Response) => {
  await pool.query('DELETE FROM clientes WHERE id=$1', [req.params.id]);
  res.json({ success: true });
});

export default router;