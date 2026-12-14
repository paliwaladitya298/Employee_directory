import { Router } from 'express';
import {
  getDesignations,
  createDesignation,
  updateDesignation,
  deleteDesignation,
} from '../controllers/designation.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/role.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/', getDesignations);
router.post('/', authorize('admin'), createDesignation);
router.patch('/:id', authorize('admin'), updateDesignation);
router.delete('/:id', authorize('admin'), deleteDesignation);

export default router;
