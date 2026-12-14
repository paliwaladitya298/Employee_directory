import User from '../models/user.model.js';
import Employee from '../models/employee.model.js';
import {
  generateToken,
  setAuthCookie,
  clearAuthCookie,
} from '../utils/generateToken.js';
import {
  validateEmail,
  validatePasswordStrength,
  stripOperators,
} from '../utils/validation.js';
import { ApiError, asyncHandler } from '../middlewares/error.middleware.js';

const populateEmployeeProfile = (query) =>
  query
    .populate('departmentId', 'name description')
    .populate('designationId', 'name departmentId')
    .populate('managerId', 'firstName lastName employeeId email profilePhoto');

export const login = asyncHandler(async (req, res) => {
  const body = stripOperators(req.body || {});
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');

  if (!validateEmail(email) || !password) {
    throw new ApiError(400, 'Please enter a valid email address and password.');
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new ApiError(
      403,
      'Your account is inactive. Please contact your administrator.'
    );
  }

  const employee = await populateEmployeeProfile(
    Employee.findOne({ userId: user._id })
  );

  if (employee && employee.status !== 'active') {
    throw new ApiError(
      403,
      'Your employment status is inactive. Please contact your administrator.'
    );
  }

  const token = generateToken(user);
  setAuthCookie(res, token);

  res.status(200).json({
    success: true,
    message: 'Signed in successfully.',
    data: {
      user: {
        _id: user._id,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      },
      employee: employee || null,
    },
  });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  res.status(200).json({
    success: true,
    message: 'Signed out successfully.',
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  const employee = await populateEmployeeProfile(
    Employee.findOne({ userId: req.user._id })
  );

  res.status(200).json({
    success: true,
    data: {
      user: {
        _id: req.user._id,
        email: req.user.email,
        role: req.user.role,
        isActive: req.user.isActive,
      },
      employee: employee || null,
    },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const body = stripOperators(req.body || {});
  const currentPassword = String(body.currentPassword || '');
  const newPassword = String(body.newPassword || '');

  if (!currentPassword || !newPassword) {
    throw new ApiError(400, 'Current password and new password are required.');
  }

  const strengthError = validatePasswordStrength(newPassword);
  if (strengthError) {
    throw new ApiError(400, strengthError);
  }

  if (currentPassword === newPassword) {
    throw new ApiError(400, 'New password must differ from your current password.');
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw new ApiError(404, 'User account not found.');
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(401, 'Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();

  const token = generateToken(user);
  setAuthCookie(res, token);

  res.status(200).json({
    success: true,
    message: 'Password updated successfully.',
  });
});
