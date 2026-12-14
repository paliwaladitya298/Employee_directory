import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import User from '../models/user.model.js';
import Department from '../models/department.model.js';
import Designation from '../models/designation.model.js';
import Employee from '../models/employee.model.js';

dotenv.config();

export const seedAdminAccount = async () => {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  const firstName = process.env.SEED_ADMIN_FIRST_NAME?.trim() || 'System';
  const lastName = process.env.SEED_ADMIN_LAST_NAME?.trim() || 'Administrator';
  const employeeId = process.env.SEED_ADMIN_EMPLOYEE_ID?.trim().toUpperCase() || 'EMP-0001';

  if (!email || !password) {
    throw new Error(
      'SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be set in environment variables.'
    );
  }

  if (password.length < 8) {
    throw new Error('SEED_ADMIN_PASSWORD must be at least 8 characters long.');
  }

  let department = await Department.findOne({ name: 'Administration' });
  if (!department) {
    department = await Department.create({
      name: 'Administration',
      description: 'Executive leadership and organizational administration.',
    });
  }

  let designation = await Designation.findOne({
    name: 'System Administrator',
    departmentId: department._id,
  });
  if (!designation) {
    designation = await Designation.create({
      name: 'System Administrator',
      departmentId: department._id,
    });
  }

  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({
      email,
      password,
      role: 'admin',
      isActive: true,
    });
    console.log(`Created admin user: ${email}`);
  } else {
    if (user.role !== 'admin' || !user.isActive) {
      user.role = 'admin';
      user.isActive = true;
      await user.save();
    }
    console.log(`Admin user already exists: ${email}`);
  }

  const existingEmployee = await Employee.findOne({ userId: user._id });
  if (!existingEmployee) {
    await Employee.create({
      employeeId,
      userId: user._id,
      firstName,
      lastName,
      email,
      phone: '+1 555 010 0001',
      departmentId: department._id,
      designationId: designation._id,
      joiningDate: new Date('2023-01-15'),
      officeLocation: 'Headquarters - San Francisco',
      bio: 'Primary directory administrator responsible for organization structure and access management.',
      skills: ['Operations', 'Directory Governance', 'Security'],
      status: 'active',
    });
    console.log(`Created linked admin employee profile (${employeeId}).`);
  } else {
    console.log(`Admin employee profile already exists (${existingEmployee.employeeId}).`);
  }
};

const isDirectExecution =
  process.argv[1] && process.argv[1].toLowerCase().includes('seedadmin');

if (isDirectExecution) {
  connectDatabase()
    .then(() => seedAdminAccount())
    .then(() => {
      console.log('Admin seed completed successfully.');
      return mongoose.disconnect();
    })
    .catch((err) => {
      console.error('Admin seed failed:', err.message);
      process.exit(1);
    });
}
