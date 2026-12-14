import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import Employee from '../models/employee.model.js';
import { getCookieName, clearAuthCookie } from '../utils/generateToken.js';
import { ApiError, asyncHandler } from './error.middleware.js';

export const authenticate = asyncHandler(async (req, res, next) => {
  const cookieToken = req.cookies?.[getCookieName()];
  const authHeader = req.headers.authorization;
  const bearerToken =
    authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  const token = cookieToken || bearerToken;
  if (!token) {
    throw new ApiError(401, 'Authentication required. Please log in.');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    clearAuthCookie(res);
    throw new ApiError(401, 'Your session has expired. Please log in again.');
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    clearAuthCookie(res);
    throw new ApiError(401, 'User account no longer exists.');
  }

  if (!user.isActive) {
    clearAuthCookie(res);
    throw new ApiError(403, 'Your account has been deactivated. Contact an administrator.');
  }

  const employee = await Employee.findOne({ userId: user._id }).select('status');
  if (employee && employee.status !== 'active') {
    clearAuthCookie(res);
    throw new ApiError(403, 'Your employee profile is currently inactive.');
  }

  req.user = user;
  next();
});
