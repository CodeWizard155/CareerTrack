import express from 'express';
import authenticateToken from '../middleware/auth.js';
import { dashboardStats } from '../controllers/resourceControllers.js';

const router = express.Router();

router.get('/', authenticateToken, dashboardStats);

export default router;
