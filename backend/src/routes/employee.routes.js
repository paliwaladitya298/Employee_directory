import { Router } from 'express';
import {
  getEmployees,
  createEmployee,
  getMyEmployeeProfile,
  updateMyEmployeeProfile,
  exportEmployeesCsv,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
  toggleEmployeeStatus,
} from '../controllers/employee.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/role.middleware.js';
import { uploadProfileImage } from '../middlewares/upload.middleware.js';

const router = Router();

router.use(authenticate);

// Static routes MUST be registered before dynamic :id routes
router.get('/', getEmployees);
router.post(
  '/',
  authorize('admin'),
  uploadProfileImage.single('profilePhoto'),
  createEmployee
);
router.get('/me', getMyEmployeeProfile);
router.patch(
  '/me',
  uploadProfileImage.single('profilePhoto'),
  updateMyEmployeeProfile
);
router.get('/export', authorize('admin'), exportEmployeesCsv);

// Dynamic :id routes
router.get('/:id', getEmployeeById);
router.patch(
  '/:id',
  authorize('admin'),
  uploadProfileImage.single('profilePhoto'),
  updateEmployee
);
router.delete('/:id', authorize('admin'), deleteEmployee);
router.patch('/:id/status', authorize('admin'), toggleEmployeeStatus);

export default router;
