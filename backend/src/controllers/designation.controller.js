import Designation from '../models/designation.model.js';
import Department from '../models/department.model.js';
import Employee from '../models/employee.model.js';
import {
  escapeRegex,
  isValidObjectId,
  pickFields,
  stripOperators,
} from '../utils/validation.js';
import { ApiError, asyncHandler } from '../middlewares/error.middleware.js';

export const getDesignations = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.departmentId) {
    if (!isValidObjectId(req.query.departmentId)) {
      throw new ApiError(400, 'Invalid departmentId filter.');
    }
    filter.departmentId = req.query.departmentId;
  }

  const designations = await Designation.find(filter)
    .populate('departmentId', 'name')
    .sort({ name: 1 })
    .lean();

  const counts = await Employee.aggregate([
    { $group: { _id: '$designationId', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

  const data = designations.map((item) => ({
    ...item,
    employeeCount: countMap.get(String(item._id)) || 0,
  }));

  res.status(200).json({
    success: true,
    data,
  });
});

export const createDesignation = asyncHandler(async (req, res) => {
  const cleanBody = pickFields(stripOperators(req.body || {}), ['name', 'departmentId']);
  const name = String(cleanBody.name || '').trim();
  const departmentId = cleanBody.departmentId;

  if (name.length < 2) {
    throw new ApiError(400, 'Designation name must be at least 2 characters.');
  }
  if (!isValidObjectId(departmentId)) {
    throw new ApiError(400, 'Please select a valid department.');
  }

  const department = await Department.findById(departmentId);
  if (!department) {
    throw new ApiError(404, 'Selected department does not exist.');
  }

  const duplicate = await Designation.findOne({
    departmentId,
    name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' },
  });
  if (duplicate) {
    throw new ApiError(
      409,
      'This designation already exists in the selected department.'
    );
  }

  const designation = await Designation.create({ name, departmentId });
  await designation.populate('departmentId', 'name');

  res.status(201).json({
    success: true,
    message: 'Designation created successfully.',
    data: {
      ...designation.toJSON(),
      employeeCount: 0,
    },
  });
});

export const updateDesignation = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid designation ID.');
  }

  const cleanBody = pickFields(stripOperators(req.body || {}), ['name', 'departmentId']);
  const designation = await Designation.findById(id);
  if (!designation) {
    throw new ApiError(404, 'Designation not found.');
  }

  const nextName =
    cleanBody.name !== undefined ? String(cleanBody.name).trim() : designation.name;
  const nextDepartmentId =
    cleanBody.departmentId !== undefined
      ? cleanBody.departmentId
      : designation.departmentId;

  if (nextName.length < 2) {
    throw new ApiError(400, 'Designation name must be at least 2 characters.');
  }
  if (!isValidObjectId(nextDepartmentId)) {
    throw new ApiError(400, 'Please select a valid department.');
  }

  const departmentExists = await Department.exists({ _id: nextDepartmentId });
  if (!departmentExists) {
    throw new ApiError(404, 'Selected department does not exist.');
  }

  const duplicate = await Designation.findOne({
    _id: { $ne: id },
    departmentId: nextDepartmentId,
    name: { $regex: `^${escapeRegex(nextName)}$`, $options: 'i' },
  });
  if (duplicate) {
    throw new ApiError(
      409,
      'This designation already exists in the selected department.'
    );
  }

  designation.name = nextName;
  designation.departmentId = nextDepartmentId;
  await designation.save();
  await designation.populate('departmentId', 'name');

  const employeeCount = await Employee.countDocuments({
    designationId: designation._id,
  });

  res.status(200).json({
    success: true,
    message: 'Designation updated successfully.',
    data: {
      ...designation.toJSON(),
      employeeCount,
    },
  });
});

export const deleteDesignation = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid designation ID.');
  }

  const designation = await Designation.findById(id);
  if (!designation) {
    throw new ApiError(404, 'Designation not found.');
  }

  const assignedEmployees = await Employee.countDocuments({ designationId: id });
  if (assignedEmployees > 0) {
    throw new ApiError(
      409,
      `Cannot delete designation while ${assignedEmployees} employee${assignedEmployees === 1 ? ' holds' : 's hold'} this title.`
    );
  }

  await designation.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Designation deleted successfully.',
  });
});
