import Employee from '../models/employee.model.js';
import User from '../models/user.model.js';
import Department from '../models/department.model.js';
import Designation from '../models/designation.model.js';
import {
  uploadProfilePhoto,
  deleteProfilePhoto,
  isCloudinaryConfigured,
} from '../config/cloudinary.js';
import { hasValidImageSignature } from '../middlewares/upload.middleware.js';
import { ApiError, asyncHandler } from '../middlewares/error.middleware.js';
import {
  escapeCsvCell,
  escapeRegex,
  isValidObjectId,
  normalizeSkills,
  parsePaginationParams,
  pickFields,
  stripOperators,
  validateEmployeePayload,
  validatePhone,
} from '../utils/validation.js';

const SORT_FIELDS = {
  firstName: 'firstName',
  lastName: 'lastName',
  employeeId: 'employeeId',
  joiningDate: 'joiningDate',
  createdAt: 'createdAt',
  status: 'status',
};

const applyEmployeePopulate = (query) =>
  query
    .populate('departmentId', 'name description')
    .populate('designationId', 'name departmentId')
    .populate('managerId', 'firstName lastName employeeId email profilePhoto')
    .populate('userId', 'email role isActive');

const buildEmployeeFilter = async (query, requesterRole) => {
  const filter = {};

  if (requesterRole !== 'admin') {
    filter.status = 'active';
  } else if (query.status && ['active', 'inactive'].includes(query.status)) {
    filter.status = query.status;
  }

  if (query.department) {
    if (!isValidObjectId(query.department)) {
      throw new ApiError(400, 'Invalid department filter parameter.');
    }
    filter.departmentId = query.department;
  }

  if (query.designation) {
    if (!isValidObjectId(query.designation)) {
      throw new ApiError(400, 'Invalid designation filter parameter.');
    }
    filter.designationId = query.designation;
  }

  const searchRaw = String(query.search || '').trim();
  if (searchRaw) {
    const escaped = escapeRegex(searchRaw);
    const regex = new RegExp(escaped, 'i');

    const matchingDesignations = await Designation.find({ name: regex })
      .select('_id')
      .lean();
    const designationIds = matchingDesignations.map((d) => d._id);

    const orClauses = [
      { firstName: regex },
      { lastName: regex },
      { employeeId: regex },
      { email: regex },
      {
        $expr: {
          $regexMatch: {
            input: { $concat: ['$firstName', ' ', '$lastName'] },
            regex: escaped,
            options: 'i',
          },
        },
      },
    ];

    if (designationIds.length > 0) {
      orClauses.push({ designationId: { $in: designationIds } });
    }

    filter.$or = orClauses;
  }

  return filter;
};

const resolveSortOption = (query) => {
  const sortField = SORT_FIELDS[query.sort] || 'firstName';
  const sortOrder = query.order === 'desc' ? -1 : 1;
  return { [sortField]: sortOrder, _id: 1 };
};

const processUploadedPhoto = async (file) => {
  if (!file) return null;
  if (!hasValidImageSignature(file.buffer, file.mimetype)) {
    throw new ApiError(
      400,
      'Uploaded file content does not match a valid JPEG, PNG, or WEBP image.'
    );
  }

  if (!isCloudinaryConfigured()) {
    return uploadProfilePhoto(file.buffer, file.mimetype);
  }

  try {
    return await uploadProfilePhoto(file.buffer, file.mimetype);
  } catch (error) {
    const httpCode = Number(error?.http_code || error?.statusCode) || null;
    const requestId =
      typeof error?.request_id === 'string' ? error.request_id : null;

    console.error('Cloudinary profile photo upload failed', {
      httpCode,
      requestId,
      message: error?.message || 'Unknown Cloudinary error',
    });

    throw new ApiError(
      502,
      `Cloudinary profile photo upload failed${httpCode ? ` (HTTP ${httpCode})` : ''}.${requestId ? ` Request ID: ${requestId}.` : ''} Check the backend log or contact Cloudinary support.`
    );
  }
};

export const getEmployees = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePaginationParams(req.query);
  const filter = await buildEmployeeFilter(req.query, req.user.role);
  const sort = resolveSortOption(req.query);

  const [employees, total] = await Promise.all([
    applyEmployeePopulate(
      Employee.find(filter).sort(sort).skip(skip).limit(limit)
    ),
    Employee.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  res.status(200).json({
    success: true,
    data: {
      employees,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    },
  });
});

export const exportEmployeesCsv = asyncHandler(async (req, res) => {
  const filter = await buildEmployeeFilter(req.query, req.user.role);
  const sort = resolveSortOption(req.query);

  const employees = await applyEmployeePopulate(
    Employee.find(filter).sort(sort)
  );

  const headers = [
    'Employee ID',
    'First Name',
    'Last Name',
    'Work Email',
    'Phone Number',
    'Department',
    'Designation',
    'Reporting Manager',
    'Office Location',
    'Joining Date',
    'Status',
    'Skills',
  ];

  const rows = employees.map((emp) => {
    const managerName = emp.managerId
      ? `${emp.managerId.firstName} ${emp.managerId.lastName} (${emp.managerId.employeeId})`
      : '';
    const joiningDate = emp.joiningDate
      ? new Date(emp.joiningDate).toISOString().split('T')[0]
      : '';
    return [
      emp.employeeId,
      emp.firstName,
      emp.lastName,
      emp.email,
      emp.phone,
      emp.departmentId?.name || '',
      emp.designationId?.name || '',
      managerName,
      emp.officeLocation,
      joiningDate,
      emp.status,
      (emp.skills || []).join('; '),
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  const csvContent = [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    'attachment; filename="employee-directory.csv"'
  );
  res.status(200).send(`\uFEFF${csvContent}`);
});

export const getMyEmployeeProfile = asyncHandler(async (req, res) => {
  const employee = await applyEmployeePopulate(
    Employee.findOne({ userId: req.user._id })
  );

  if (!employee) {
    throw new ApiError(404, 'Employee profile not found for your account.');
  }

  res.status(200).json({
    success: true,
    data: employee,
  });
});

export const updateMyEmployeeProfile = asyncHandler(async (req, res) => {
  const employee = await Employee.findOne({ userId: req.user._id }).select(
    '+profilePhotoPublicId'
  );

  if (!employee) {
    throw new ApiError(404, 'Employee profile not found.');
  }

  const allowedBody = pickFields(stripOperators(req.body || {}), [
    'phone',
    'officeLocation',
    'bio',
    'skills',
  ]);

  if (allowedBody.phone !== undefined) {
    if (!validatePhone(allowedBody.phone)) {
      throw new ApiError(400, 'Please enter a valid phone number.');
    }
    employee.phone = String(allowedBody.phone).trim();
  }

  if (allowedBody.officeLocation !== undefined) {
    const location = String(allowedBody.officeLocation).trim();
    if (!location) {
      throw new ApiError(400, 'Office location cannot be empty.');
    }
    employee.officeLocation = location;
  }

  if (allowedBody.bio !== undefined) {
    employee.bio = String(allowedBody.bio).trim();
  }

  if (allowedBody.skills !== undefined) {
    employee.skills = normalizeSkills(allowedBody.skills);
  }

  if (req.file) {
    const uploaded = await processUploadedPhoto(req.file);
    const previousPublicId = employee.profilePhotoPublicId;
    employee.profilePhoto = uploaded.url;
    employee.profilePhotoPublicId = uploaded.publicId;
    if (previousPublicId) {
      await deleteProfilePhoto(previousPublicId);
    }
  } else if (req.body?.removePhoto === 'true' || req.body?.removePhoto === true) {
    if (employee.profilePhotoPublicId) {
      await deleteProfilePhoto(employee.profilePhotoPublicId);
    }
    employee.profilePhoto = '';
    employee.profilePhotoPublicId = '';
  }

  await employee.save();

  const updated = await applyEmployeePopulate(Employee.findById(employee._id));

  res.status(200).json({
    success: true,
    message: 'Your profile has been updated.',
    data: updated,
  });
});

export const getEmployeeById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid employee ID.');
  }

  const employee = await applyEmployeePopulate(Employee.findById(id));
  if (!employee) {
    throw new ApiError(404, 'Employee not found.');
  }

  if (req.user.role !== 'admin' && employee.status !== 'active') {
    throw new ApiError(404, 'Employee not found.');
  }

  const directReports = await Employee.find({
    managerId: employee._id,
    ...(req.user.role !== 'admin' ? { status: 'active' } : {}),
  })
    .populate('designationId', 'name')
    .select('firstName lastName employeeId profilePhoto designationId email')
    .sort({ firstName: 1 })
    .lean();

  res.status(200).json({
    success: true,
    data: {
      ...employee.toJSON(),
      directReports,
    },
  });
});

export const createEmployee = asyncHandler(async (req, res) => {
  const cleanBody = pickFields(stripOperators(req.body || {}), [
    'employeeId',
    'firstName',
    'lastName',
    'email',
    'password',
    'role',
    'phone',
    'departmentId',
    'designationId',
    'managerId',
    'joiningDate',
    'officeLocation',
    'bio',
    'skills',
    'status',
  ]);

  const validationErrors = validateEmployeePayload(cleanBody, { isUpdate: false });
  if (validationErrors.length > 0) {
    throw new ApiError(400, validationErrors[0], validationErrors);
  }

  const email = String(cleanBody.email).trim().toLowerCase();
  const employeeId = String(cleanBody.employeeId).trim().toUpperCase();
  const status = cleanBody.status || 'active';
  const role = cleanBody.role || 'employee';

  const [existingUser, existingEmpId, existingEmpEmail, department, designation] =
    await Promise.all([
      User.findOne({ email }),
      Employee.findOne({ employeeId }),
      Employee.findOne({ email }),
      Department.findById(cleanBody.departmentId),
      Designation.findById(cleanBody.designationId),
    ]);

  if (existingUser || existingEmpEmail) {
    throw new ApiError(409, 'An account with this work email already exists.');
  }
  if (existingEmpId) {
    throw new ApiError(409, 'An employee with this Employee ID already exists.');
  }
  if (!department) {
    throw new ApiError(404, 'Selected department does not exist.');
  }
  if (!designation) {
    throw new ApiError(404, 'Selected designation does not exist.');
  }
  if (String(designation.departmentId) !== String(department._id)) {
    throw new ApiError(
      400,
      'Selected designation does not belong to the selected department.'
    );
  }

  let managerId = null;
  if (cleanBody.managerId) {
    const manager = await Employee.findById(cleanBody.managerId);
    if (!manager) {
      throw new ApiError(404, 'Selected reporting manager does not exist.');
    }
    managerId = manager._id;
  }

  let uploadedPhoto = null;
  if (req.file) {
    uploadedPhoto = await processUploadedPhoto(req.file);
  }

  let createdUser = null;
  try {
    createdUser = await User.create({
      email,
      password: cleanBody.password,
      role,
      isActive: status === 'active',
    });

    const employee = await Employee.create({
      employeeId,
      userId: createdUser._id,
      firstName: String(cleanBody.firstName).trim(),
      lastName: String(cleanBody.lastName).trim(),
      email,
      phone: String(cleanBody.phone).trim(),
      departmentId: department._id,
      designationId: designation._id,
      managerId,
      joiningDate: new Date(cleanBody.joiningDate),
      officeLocation: String(cleanBody.officeLocation).trim(),
      profilePhoto: uploadedPhoto?.url || '',
      profilePhotoPublicId: uploadedPhoto?.publicId || '',
      bio: String(cleanBody.bio || '').trim(),
      skills: normalizeSkills(cleanBody.skills) || [],
      status,
    });

    const populated = await applyEmployeePopulate(Employee.findById(employee._id));

    res.status(201).json({
      success: true,
      message: 'Employee created successfully.',
      data: populated,
    });
  } catch (err) {
    if (createdUser) {
      await User.findByIdAndDelete(createdUser._id).catch(() => {});
    }
    if (uploadedPhoto?.publicId) {
      await deleteProfilePhoto(uploadedPhoto.publicId);
    }
    throw err;
  }
});

export const updateEmployee = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid employee ID.');
  }

  const employee = await Employee.findById(id).select('+profilePhotoPublicId');
  if (!employee) {
    throw new ApiError(404, 'Employee not found.');
  }

  const cleanBody = pickFields(stripOperators(req.body || {}), [
    'employeeId',
    'firstName',
    'lastName',
    'email',
    'role',
    'phone',
    'departmentId',
    'designationId',
    'managerId',
    'joiningDate',
    'officeLocation',
    'bio',
    'skills',
    'status',
  ]);

  const validationErrors = validateEmployeePayload(cleanBody, { isUpdate: true });
  if (validationErrors.length > 0) {
    throw new ApiError(400, validationErrors[0], validationErrors);
  }

  const nextDepartmentId = cleanBody.departmentId || employee.departmentId;
  const nextDesignationId = cleanBody.designationId || employee.designationId;

  const [department, designation] = await Promise.all([
    Department.findById(nextDepartmentId),
    Designation.findById(nextDesignationId),
  ]);

  if (!department) {
    throw new ApiError(404, 'Selected department does not exist.');
  }
  if (!designation) {
    throw new ApiError(404, 'Selected designation does not exist.');
  }
  if (String(designation.departmentId) !== String(department._id)) {
    throw new ApiError(
      400,
      'Selected designation does not belong to the selected department.'
    );
  }

  if (cleanBody.employeeId !== undefined) {
    const normalizedId = String(cleanBody.employeeId).trim().toUpperCase();
    const duplicateId = await Employee.findOne({
      _id: { $ne: id },
      employeeId: normalizedId,
    });
    if (duplicateId) {
      throw new ApiError(409, 'Another employee already uses this Employee ID.');
    }
    employee.employeeId = normalizedId;
  }

  const linkedUser = await User.findById(employee.userId);
  if (!linkedUser) {
    throw new ApiError(404, 'Linked user account not found.');
  }

  if (cleanBody.email !== undefined) {
    const normalizedEmail = String(cleanBody.email).trim().toLowerCase();
    const [dupEmp, dupUser] = await Promise.all([
      Employee.findOne({ _id: { $ne: id }, email: normalizedEmail }),
      User.findOne({ _id: { $ne: linkedUser._id }, email: normalizedEmail }),
    ]);
    if (dupEmp || dupUser) {
      throw new ApiError(409, 'Another account already uses this work email.');
    }
    employee.email = normalizedEmail;
    linkedUser.email = normalizedEmail;
  }

  if (cleanBody.role !== undefined && ['admin', 'employee'].includes(cleanBody.role)) {
    if (String(linkedUser._id) === String(req.user._id) && cleanBody.role !== 'admin') {
      throw new ApiError(400, 'You cannot remove your own administrator role.');
    }
    linkedUser.role = cleanBody.role;
  }

  if (cleanBody.status !== undefined) {
    if (
      String(linkedUser._id) === String(req.user._id) &&
      cleanBody.status === 'inactive'
    ) {
      throw new ApiError(400, 'You cannot deactivate your own administrator account.');
    }
    employee.status = cleanBody.status;
    linkedUser.isActive = cleanBody.status === 'active';
  }

  if (cleanBody.managerId !== undefined) {
    if (cleanBody.managerId === '' || cleanBody.managerId === null) {
      employee.managerId = null;
    } else {
      if (String(cleanBody.managerId) === String(employee._id)) {
        throw new ApiError(400, 'An employee cannot report to themselves.');
      }
      const managerExists = await Employee.exists({ _id: cleanBody.managerId });
      if (!managerExists) {
        throw new ApiError(404, 'Selected reporting manager does not exist.');
      }
      employee.managerId = cleanBody.managerId;
    }
  }

  if (cleanBody.firstName !== undefined) {
    employee.firstName = String(cleanBody.firstName).trim();
  }
  if (cleanBody.lastName !== undefined) {
    employee.lastName = String(cleanBody.lastName).trim();
  }
  if (cleanBody.phone !== undefined) {
    employee.phone = String(cleanBody.phone).trim();
  }
  if (cleanBody.joiningDate !== undefined) {
    employee.joiningDate = new Date(cleanBody.joiningDate);
  }
  if (cleanBody.officeLocation !== undefined) {
    employee.officeLocation = String(cleanBody.officeLocation).trim();
  }
  if (cleanBody.bio !== undefined) {
    employee.bio = String(cleanBody.bio).trim();
  }
  if (cleanBody.skills !== undefined) {
    employee.skills = normalizeSkills(cleanBody.skills);
  }

  employee.departmentId = department._id;
  employee.designationId = designation._id;

  if (req.file) {
    const uploaded = await processUploadedPhoto(req.file);
    const oldPublicId = employee.profilePhotoPublicId;
    employee.profilePhoto = uploaded.url;
    employee.profilePhotoPublicId = uploaded.publicId;
    if (oldPublicId) {
      await deleteProfilePhoto(oldPublicId);
    }
  } else if (req.body?.removePhoto === 'true' || req.body?.removePhoto === true) {
    if (employee.profilePhotoPublicId) {
      await deleteProfilePhoto(employee.profilePhotoPublicId);
    }
    employee.profilePhoto = '';
    employee.profilePhotoPublicId = '';
  }

  await linkedUser.save();
  await employee.save();

  const updated = await applyEmployeePopulate(Employee.findById(employee._id));

  res.status(200).json({
    success: true,
    message: 'Employee updated successfully.',
    data: updated,
  });
});

export const toggleEmployeeStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid employee ID.');
  }

  const employee = await Employee.findById(id);
  if (!employee) {
    throw new ApiError(404, 'Employee not found.');
  }

  if (String(employee.userId) === String(req.user._id)) {
    throw new ApiError(400, 'You cannot deactivate your own account.');
  }

  const requestedStatus = req.body?.status;
  const nextStatus =
    requestedStatus && ['active', 'inactive'].includes(requestedStatus)
      ? requestedStatus
      : employee.status === 'active'
        ? 'inactive'
        : 'active';

  employee.status = nextStatus;
  await employee.save();

  await User.findByIdAndUpdate(employee.userId, {
    $set: { isActive: nextStatus === 'active' },
  });

  const updated = await applyEmployeePopulate(Employee.findById(employee._id));

  res.status(200).json({
    success: true,
    message: `Employee account ${nextStatus === 'active' ? 'activated' : 'deactivated'}.`,
    data: updated,
  });
});

export const deleteEmployee = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid employee ID.');
  }

  const employee = await Employee.findById(id).select('+profilePhotoPublicId');
  if (!employee) {
    throw new ApiError(404, 'Employee not found.');
  }

  if (String(employee.userId) === String(req.user._id)) {
    throw new ApiError(400, 'You cannot delete your own administrator account.');
  }

  await Employee.updateMany({ managerId: employee._id }, { $set: { managerId: null } });

  if (employee.profilePhotoPublicId) {
    await deleteProfilePhoto(employee.profilePhotoPublicId);
  }

  await User.findByIdAndDelete(employee.userId);
  await employee.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Employee deleted successfully.',
  });
});
