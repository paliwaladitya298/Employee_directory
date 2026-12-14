import mongoose from 'mongoose';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d][\d\s().-]{5,24}$/;

export const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

export const escapeRegex = (value = '') =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const stripOperators = (input) => {
  if (Array.isArray(input)) {
    return input.map(stripOperators);
  }
  if (input && typeof input === 'object' && !(input instanceof Date)) {
    const clean = {};
    for (const [key, val] of Object.entries(input)) {
      if (key.startsWith('$') || key.includes('.')) continue;
      clean[key] = stripOperators(val);
    }
    return clean;
  }
  return input;
};

export const pickFields = (source = {}, allowedFields = []) => {
  const result = {};
  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(source, field) && source[field] !== undefined) {
      result[field] = source[field];
    }
  }
  return result;
};

export const normalizeSkills = (skillsInput) => {
  if (skillsInput === undefined) return undefined;
  let arr = [];
  if (Array.isArray(skillsInput)) {
    arr = skillsInput;
  } else if (typeof skillsInput === 'string') {
    const trimmed = skillsInput.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        arr = Array.isArray(parsed) ? parsed : [trimmed];
      } catch {
        arr = trimmed.split(',');
      }
    } else {
      arr = trimmed.split(',');
    }
  }
  const unique = new Set(
    arr
      .map((item) => String(item).trim())
      .filter((item) => item.length > 0 && item.length <= 50)
  );
  return Array.from(unique).slice(0, 25);
};

export const validateEmail = (email) =>
  typeof email === 'string' && EMAIL_REGEX.test(email.trim());

export const validatePhone = (phone) =>
  typeof phone === 'string' && PHONE_REGEX.test(phone.trim());

export const validatePasswordStrength = (password) => {
  if (typeof password !== 'string' || password.length < 8) {
    return 'Password must be at least 8 characters long';
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must include at least one letter and one number';
  }
  return null;
};

export const parsePaginationParams = (query = {}) => {
  const rawPage = Number.parseInt(query.page, 10);
  const rawLimit = Number.parseInt(query.limit, 10);
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;
  const limit = Number.isFinite(rawLimit) && rawLimit >= 1 ? Math.min(rawLimit, 50) : 12;
  return { page, limit, skip: (page - 1) * limit };
};

export const validateEmployeePayload = (payload, { isUpdate = false } = {}) => {
  const errors = [];

  if (!isUpdate || payload.firstName !== undefined) {
    if (!String(payload.firstName || '').trim()) {
      errors.push('First name is required');
    }
  }
  if (!isUpdate || payload.lastName !== undefined) {
    if (!String(payload.lastName || '').trim()) {
      errors.push('Last name is required');
    }
  }
  if (!isUpdate || payload.employeeId !== undefined) {
    if (!String(payload.employeeId || '').trim()) {
      errors.push('Employee ID is required');
    }
  }
  if (!isUpdate || payload.email !== undefined) {
    if (!validateEmail(payload.email)) {
      errors.push('A valid work email address is required');
    }
  }
  if (!isUpdate || payload.phone !== undefined) {
    if (!validatePhone(payload.phone)) {
      errors.push('A valid phone number is required');
    }
  }
  if (!isUpdate || payload.departmentId !== undefined) {
    if (!isValidObjectId(payload.departmentId)) {
      errors.push('A valid department is required');
    }
  }
  if (!isUpdate || payload.designationId !== undefined) {
    if (!isValidObjectId(payload.designationId)) {
      errors.push('A valid designation is required');
    }
  }
  if (payload.managerId !== undefined && payload.managerId !== null && payload.managerId !== '') {
    if (!isValidObjectId(payload.managerId)) {
      errors.push('Reporting manager ID is invalid');
    }
  }
  if (!isUpdate || payload.joiningDate !== undefined) {
    const dt = new Date(payload.joiningDate);
    if (!payload.joiningDate || Number.isNaN(dt.getTime())) {
      errors.push('A valid joining date is required');
    }
  }
  if (!isUpdate || payload.officeLocation !== undefined) {
    if (!String(payload.officeLocation || '').trim()) {
      errors.push('Office location is required');
    }
  }
  if (payload.status !== undefined && !['active', 'inactive'].includes(payload.status)) {
    errors.push('Status must be active or inactive');
  }
  if (!isUpdate) {
    const pwError = validatePasswordStrength(payload.password);
    if (pwError) errors.push(pwError);
    if (payload.role !== undefined && !['admin', 'employee'].includes(payload.role)) {
      errors.push('Role must be admin or employee');
    }
  }

  return errors;
};

export const escapeCsvCell = (value) => {
  const str = value === null || value === undefined ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
};
