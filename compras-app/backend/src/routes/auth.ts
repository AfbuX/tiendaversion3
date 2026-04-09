import { Router, Request, Response } from 'express';
import pool from '../db';

const router = Router();

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response) => {
  const { username, password } = req.body;
  try {
    const result = await pool.query(
      'SELECT * FROM usuarios WHERE username = $1 AND password = $2',
      [username, password]
    );
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }
    res.json({ success: true, user: { id: result.rows[0].id, username: result.rows[0].username } });
  } catch (err) {
    res.status(500).json({ error: 'Error del servidor' });
  }
});

export default router;