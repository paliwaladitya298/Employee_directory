import Department from '../models/department.model.js';
import Designation from '../models/designation.model.js';
import Employee from '../models/employee.model.js';
import {
  escapeRegex,
  isValidObjectId,
  pickFields,
  stripOperators,
} from '../utils/validation.js';
import { ApiError, asyncHandler } from '../middlewares/error.middleware.js';

export const getDepartments = asyncHandler(async (_req, res) => {
  const departments = await Department.aggregate([
    { $sort: { name: 1 } },
    {
      $lookup: {
        from: 'employees',
        localField: '_id',
        foreignField: 'departmentId',
        as: 'employees',
      },
    },
    {
      $lookup: {
        from: 'designations',
        localField: '_id',
        foreignField: 'departmentId',
        as: 'designations',
      },
    },
    {
      $project: {
        _id: 1,
        name: 1,
        description: 1,
        createdAt: 1,
        updatedAt: 1,
        employeeCount: { $size: '$employees' },
        activeEmployeeCount: {
          $size: {
            $filter: {
              input: '$employees',
              as: 'emp',
              cond: { $eq: ['$$emp.status', 'active'] },
            },
          },
        },
        designationCount: { $size: '$designations' },
      },
    },
  ]);

  res.status(200).json({
    success: true,
    data: departments,
  });
});

export const createDepartment = asyncHandler(async (req, res) => {
  const cleanBody = pickFields(stripOperators(req.body || {}), ['name', 'description']);
  const name = String(cleanBody.name || '').trim();
  const description = String(cleanBody.description || '').trim();

  if (name.length < 2) {
    throw new ApiError(400, 'Department name must be at least 2 characters.');
  }

  const existing = await Department.findOne({
    name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' },
  });
  if (existing) {
    throw new ApiError(409, 'A department with this name already exists.');
  }

  const department = await Department.create({ name, description });

  res.status(201).json({
    success: true,
    message: 'Department created successfully.',
    data: {
      ...department.toJSON(),
      employeeCount: 0,
      activeEmployeeCount: 0,
      designationCount: 0,
    },
  });
});

export const updateDepartment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid department ID.');
  }

  const cleanBody = pickFields(stripOperators(req.body || {}), ['name', 'description']);
  const department = await Department.findById(id);
  if (!department) {
    throw new ApiError(404, 'Department not found.');
  }

  if (cleanBody.name !== undefined) {
    const name = String(cleanBody.name).trim();
    if (name.length < 2) {
      throw new ApiError(400, 'Department name must be at least 2 characters.');
    }
    const duplicate = await Department.findOne({
      _id: { $ne: id },
      name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' },
    });
    if (duplicate) {
      throw new ApiError(409, 'Another department with this name already exists.');
    }
    department.name = name;
  }

  if (cleanBody.description !== undefined) {
    department.description = String(cleanBody.description).trim();
  }

  await department.save();

  const employeeCount = await Employee.countDocuments({ departmentId: department._id });
  const activeEmployeeCount = await Employee.countDocuments({
    departmentId: department._id,
    status: 'active',
  });
  const designationCount = await Designation.countDocuments({ departmentId: department._id });

  res.status(200).json({
    success: true,
    message: 'Department updated successfully.',
    data: {
      ...department.toJSON(),
      employeeCount,
      activeEmployeeCount,
      designationCount,
    },
  });
});

export const deleteDepartment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid department ID.');
  }

  const department = await Department.findById(id);
  if (!department) {
    throw new ApiError(404, 'Department not found.');
  }

  const assignedEmployees = await Employee.countDocuments({ departmentId: id });
  if (assignedEmployees > 0) {
    throw new ApiError(
      409,
      `Cannot delete department while ${assignedEmployees} employee${assignedEmployees === 1 ? ' is' : 's are'} assigned to it.`
    );
  }

  await Designation.deleteMany({ departmentId: id });
  await department.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Department deleted successfully.',
  });
});
