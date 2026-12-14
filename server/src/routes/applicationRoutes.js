import express from 'express';
import authenticateToken from '../middleware/auth.js';
import { applications } from '../controllers/resourceControllers.js';

const router = express.Router();

// All routes require login; handlers scope every query to req.user.id
router.use(authenticateToken);

router.route('/').get(applications.list).post(applications.create);
router.route('/:id').get(applications.getOne).put(applications.update).delete(applications.remove);

export default router;
