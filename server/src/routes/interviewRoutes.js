import express from 'express';
import authenticateToken from '../middleware/auth.js';
import { interviews } from '../controllers/resourceControllers.js';

const router = express.Router();

// All routes require login; handlers scope every query to req.user.id
router.use(authenticateToken);

router.route('/').get(interviews.list).post(interviews.create);
router.route('/:id').get(interviews.getOne).put(interviews.update).delete(interviews.remove);

export default router;
