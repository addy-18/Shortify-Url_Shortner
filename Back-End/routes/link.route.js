import express from 'express';
import { createShortUrlController, getAllUserLinks, getLinkStatsController } from '../controllers/link.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';



const router = express.Router();
router.post('/create',authenticateToken, createShortUrlController)
router.get('/stats/:linkId', authenticateToken, getLinkStatsController);
router.get('/userlinks', authenticateToken, getAllUserLinks);

export default router;