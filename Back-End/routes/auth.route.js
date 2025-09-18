// routes/auth.js
import express from 'express';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { registerUser ,login, refresh, logout } from '../controllers/auth.controller.js';
import { get_current_user } from '../controllers/auth.controller.js';

const router = express.Router();

router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.post('/register' , registerUser)
router.get('/me', authenticateToken,get_current_user );

export default router;