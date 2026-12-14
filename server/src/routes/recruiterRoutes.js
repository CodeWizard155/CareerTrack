import express from 'express';
import authenticateToken from '../middleware/auth.js';
import { recruiters } from '../controllers/resourceControllers.js';

const router = express.Router();

// All routes require login; handlers scope every query to req.user.id
router.use(authenticateToken);

router.route('/').get(recruiters.list).post(recruiters.create);
router.route('/:id').get(recruiters.getOne).put(recruiters.update).delete(recruiters.remove);

export default router;
