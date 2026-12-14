import Employee from '../models/employee.model.js';
import Department from '../models/department.model.js';
import Designation from '../models/designation.model.js';
import { asyncHandler } from '../middlewares/error.middleware.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  const isAdmin = req.user.role === 'admin';

  const [
    totalEmployees,
    activeEmployees,
    inactiveEmployees,
    totalDepartments,
    totalDesignations,
    departmentDistribution,
    recentEmployees,
  ] = await Promise.all([
    Employee.countDocuments(),
    Employee.countDocuments({ status: 'active' }),
    Employee.countDocuments({ status: 'inactive' }),
    Department.countDocuments(),
    Designation.countDocuments(),
    Department.aggregate([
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
        $project: {
          _id: 1,
          name: 1,
          totalCount: { $size: '$employees' },
          activeCount: {
            $size: {
              $filter: {
                input: '$employees',
                as: 'emp',
                cond: { $eq: ['$$emp.status', 'active'] },
              },
            },
          },
        },
      },
      { $sort: { activeCount: -1, name: 1 } },
    ]),
    Employee.find(isAdmin ? {} : { status: 'active' })
      .populate('departmentId', 'name')
      .populate('designationId', 'name')
      .sort({ createdAt: -1 })
      .limit(6)
      .select(
        'firstName lastName employeeId email profilePhoto departmentId designationId officeLocation joiningDate status createdAt'
      )
      .lean(),
  ]);

  res.status(200).json({
    success: true,
    data: {
      summary: {
        totalEmployees: isAdmin ? totalEmployees : activeEmployees,
        activeEmployees,
        inactiveEmployees: isAdmin ? inactiveEmployees : undefined,
        totalDepartments,
        totalDesignations,
      },
      departmentDistribution: departmentDistribution.map((dept) => ({
        _id: dept._id,
        name: dept.name,
        count: isAdmin ? dept.totalCount : dept.activeCount,
        activeCount: dept.activeCount,
      })),
      recentEmployees,
    },
  });
});
