import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_key_for_automated_suite_32chars';
process.env.COOKIE_NAME = 'emp_dir_token';
process.env.CORS_ORIGIN = 'http://localhost:5173';
process.env.SEED_ADMIN_EMAIL = 'admin@testorg.com';
process.env.SEED_ADMIN_PASSWORD = 'AdminPassword123';

const { default: app } = await import('../src/app.js');
const { seedAdminAccount } = await import('../src/utils/seedAdmin.js');
const { default: User } = await import('../src/models/user.model.js');
const { default: Employee } = await import('../src/models/employee.model.js');

let mongoServer;
const adminAgent = request.agent(app);
const employeeAgent = request.agent(app);

let engineeringDeptId;
let designDeptId;
let seniorEngDesigId;
let designerDesigId;
let createdEmployeeId;

// Minimal valid 1x1 PNG buffer for upload testing
const VALID_PNG_BUFFER = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
  'hex'
);

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await seedAdminAccount();
});

after(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe('Employee Directory API Integration Tests', () => {
  it('GET /api/health returns service status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.status, 'ok');
  });

  it('rejects unauthenticated access to protected routes', async () => {
    const res = await request(app).get('/api/employees');
    assert.equal(res.status, 401);
  });

  it('authenticates seeded admin via HTTP-only cookie and never exposes password', async () => {
    const badRes = await adminAgent
      .post('/api/auth/login')
      .send({ email: 'admin@testorg.com', password: 'WrongPassword1' });
    assert.equal(badRes.status, 401);

    const res = await adminAgent
      .post('/api/auth/login')
      .send({ email: 'admin@testorg.com', password: 'AdminPassword123' });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.role, 'admin');
    assert.equal(res.body.data.user.password, undefined);

    const setCookieHeader = res.headers['set-cookie']?.join('; ') || '';
    assert.match(setCookieHeader, /emp_dir_token=/);
    assert.match(setCookieHeader, /HttpOnly/i);

    const meRes = await adminAgent.get('/api/auth/me');
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.data.user.email, 'admin@testorg.com');
  });

  it('allows admin to create departments and designations', async () => {
    const engRes = await adminAgent
      .post('/api/departments')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({
        name: 'Engineering',
        description: 'Software platform and cloud infrastructure.',
      });
    assert.equal(engRes.status, 201);
    engineeringDeptId = engRes.body.data._id;

    const designRes = await adminAgent
      .post('/api/departments')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({
        name: 'Product Design',
        description: 'UX research and interface architecture.',
      });
    assert.equal(designRes.status, 201);
    designDeptId = designRes.body.data._id;

    const desig1 = await adminAgent
      .post('/api/designations')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({
        name: 'Senior Software Engineer',
        departmentId: engineeringDeptId,
      });
    assert.equal(desig1.status, 201);
    seniorEngDesigId = desig1.body.data._id;

    const desig2 = await adminAgent
      .post('/api/designations')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({
        name: 'Product Designer',
        departmentId: designDeptId,
      });
    assert.equal(desig2.status, 201);
    designerDesigId = desig2.body.data._id;
  });

  it('allows admin to create an employee with profile image and login credentials', async () => {
    const res = await adminAgent
      .post('/api/employees')
      .set('X-Requested-With', 'XMLHttpRequest')
      .field('firstName', 'Rahul')
      .field('lastName', 'Verma')
      .field('employeeId', 'EMP-2001')
      .field('email', 'rahul.verma@testorg.com')
      .field('password', 'RahulPass123')
      .field('role', 'employee')
      .field('phone', '+1 415 555 0144')
      .field('departmentId', engineeringDeptId)
      .field('designationId', seniorEngDesigId)
      .field('joiningDate', '2024-02-01')
      .field('officeLocation', 'Bengaluru Hub')
      .field('bio', 'Backend engineer building directory services.')
      .field('skills', JSON.stringify(['Node.js', 'MongoDB', 'React']))
      .field('status', 'active')
      .attach('profilePhoto', VALID_PNG_BUFFER, {
        filename: 'avatar.png',
        contentType: 'image/png',
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.data.employeeId, 'EMP-2001');
    assert.ok(res.body.data.profilePhoto);
    createdEmployeeId = res.body.data._id;

    // Create a second employee for search/filter/pagination verification
    const res2 = await adminAgent
      .post('/api/employees')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({
        firstName: 'Clara',
        lastName: 'Lin',
        employeeId: 'EMP-2002',
        email: 'clara.lin@testorg.com',
        password: 'ClaraPass123',
        role: 'employee',
        phone: '+1 415 555 0199',
        departmentId: designDeptId,
        designationId: designerDesigId,
        joiningDate: '2024-03-15',
        officeLocation: 'San Francisco HQ',
        status: 'active',
      });
    assert.equal(res2.status, 201);
  });

  it('prevents deleting a department or designation while employees are assigned', async () => {
    const deptDelRes = await adminAgent
      .delete(`/api/departments/${engineeringDeptId}`)
      .set('X-Requested-With', 'XMLHttpRequest');
    assert.equal(deptDelRes.status, 409);

    const desigDelRes = await adminAgent
      .delete(`/api/designations/${seniorEngDesigId}`)
      .set('X-Requested-With', 'XMLHttpRequest');
    assert.equal(desigDelRes.status, 409);
  });

  it('supports server-side search, filtering, sorting, pagination, and CSV export', async () => {
    const searchByName = await adminAgent.get('/api/employees?search=Rahul');
    assert.equal(searchByName.status, 200);
    assert.equal(searchByName.body.data.employees.length, 1);
    assert.equal(searchByName.body.data.employees[0].employeeId, 'EMP-2001');

    const searchByDesig = await adminAgent.get('/api/employees?search=Designer');
    assert.equal(searchByDesig.status, 200);
    assert.equal(searchByDesig.body.data.employees.length, 1);
    assert.equal(searchByDesig.body.data.employees[0].employeeId, 'EMP-2002');

    const filterDept = await adminAgent.get(
      `/api/employees?department=${engineeringDeptId}&page=1&limit=1&sort=firstName&order=asc`
    );
    assert.equal(filterDept.status, 200);
    assert.equal(filterDept.body.data.pagination.total, 1);
    assert.equal(filterDept.body.data.pagination.totalPages, 1);

    const csvRes = await adminAgent.get('/api/employees/export');
    assert.equal(csvRes.status, 200);
    assert.match(csvRes.headers['content-type'], /text\/csv/);
    assert.match(csvRes.text, /EMP-2001/);
    assert.match(csvRes.text, /Rahul/);
  });

  it('enforces RBAC: employees can view directory & update own profile, but cannot access admin actions', async () => {
    const loginRes = await employeeAgent
      .post('/api/auth/login')
      .send({ email: 'rahul.verma@testorg.com', password: 'RahulPass123' });
    assert.equal(loginRes.status, 200);
    assert.equal(loginRes.body.data.user.role, 'employee');

    // Blocked admin endpoints
    const createDeptAttempt = await employeeAgent
      .post('/api/departments')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ name: 'Unauthorized Dept' });
    assert.equal(createDeptAttempt.status, 403);

    const createEmpAttempt = await employeeAgent
      .post('/api/employees')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ firstName: 'Hack' });
    assert.equal(createEmpAttempt.status, 403);

    const exportAttempt = await employeeAgent.get('/api/employees/export');
    assert.equal(exportAttempt.status, 403);

    // Allowed own profile update (permitted fields only)
    const selfUpdate = await employeeAgent
      .patch('/api/employees/me')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({
        phone: '+1 415 555 0177',
        officeLocation: 'Remote - Pune',
        role: 'admin',
        status: 'inactive',
      });
    assert.equal(selfUpdate.status, 200);
    assert.equal(selfUpdate.body.data.phone, '+1 415 555 0177');
    assert.equal(selfUpdate.body.data.officeLocation, 'Remote - Pune');
    assert.equal(selfUpdate.body.data.status, 'active');

    // Verify User role did not escalate
    const userCheck = await User.findOne({ email: 'rahul.verma@testorg.com' });
    assert.equal(userCheck.role, 'employee');

    // Change own password
    const pwRes = await employeeAgent
      .patch('/api/auth/change-password')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({
        currentPassword: 'RahulPass123',
        newPassword: 'RahulNewPass456',
      });
    assert.equal(pwRes.status, 200);
  });

  it('synchronizes employee deactivation with user access & blocks inactive users', async () => {
    const deactivateRes = await adminAgent
      .patch(`/api/employees/${createdEmployeeId}/status`)
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ status: 'inactive' });
    assert.equal(deactivateRes.status, 200);
    assert.equal(deactivateRes.body.data.status, 'inactive');

    const deactivatedUser = await User.findOne({
      email: 'rahul.verma@testorg.com',
    });
    assert.equal(deactivatedUser.isActive, false);

    // Deactivated employee cannot access protected APIs
    const blockedRes = await employeeAgent.get('/api/employees');
    assert.equal(blockedRes.status, 403);

    // Reactivate employee
    const reactivateRes = await adminAgent
      .patch(`/api/employees/${createdEmployeeId}/status`)
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ status: 'active' });
    assert.equal(reactivateRes.status, 200);
  });

  it('returns accurate dashboard statistics', async () => {
    const statsRes = await adminAgent.get('/api/dashboard/stats');
    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.body.data.summary.totalEmployees, 3); // Admin + 2 employees
    assert.equal(statsRes.body.data.summary.activeEmployees, 3);
    assert.equal(statsRes.body.data.summary.totalDepartments, 3);
    assert.ok(Array.isArray(statsRes.body.data.departmentDistribution));
    assert.ok(statsRes.body.data.recentEmployees.length > 0);
  });

  it('allows admin to update email (synced with User) and delete an employee', async () => {
    const updateRes = await adminAgent
      .patch(`/api/employees/${createdEmployeeId}`)
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ email: 'rahul.v.updated@testorg.com' });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.email, 'rahul.v.updated@testorg.com');

    const syncedUser = await User.findById(updateRes.body.data.userId._id);
    assert.equal(syncedUser.email, 'rahul.v.updated@testorg.com');

    const deleteRes = await adminAgent
      .delete(`/api/employees/${createdEmployeeId}`)
      .set('X-Requested-With', 'XMLHttpRequest');
    assert.equal(deleteRes.status, 200);

    const deletedEmp = await Employee.findById(createdEmployeeId);
    assert.equal(deletedEmp, null);
    const deletedUser = await User.findById(syncedUser._id);
    assert.equal(deletedUser, null);
  });
});
