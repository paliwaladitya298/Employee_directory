import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import User from '../models/user.model.js';
import Department from '../models/department.model.js';
import Designation from '../models/designation.model.js';
import Employee from '../models/employee.model.js';
import { seedAdminAccount } from './seedAdmin.js';

dotenv.config();

const DEPARTMENTS_DATA = [
  {
    name: 'Engineering',
    description: 'Platform architecture, web & mobile application development, and cloud reliability.',
  },
  {
    name: 'Product & Design',
    description: 'Product strategy, user research, interaction design, and design systems.',
  },
  {
    name: 'People & Operations',
    description: 'Talent acquisition, employee experience, workplace operations, and culture.',
  },
  {
    name: 'Finance & Legal',
    description: 'Financial planning, accounting, compliance, and corporate governance.',
  },
  {
    name: 'Customer Success',
    description: 'Enterprise onboarding, technical support, and long-term client partnerships.',
  },
];

const DESIGNATIONS_BY_DEPT = {
  Engineering: ['VP of Engineering', 'Staff Software Engineer', 'Senior Software Engineer', 'Frontend Engineer', 'DevOps Engineer'],
  'Product & Design': ['Head of Design', 'Senior Product Manager', 'Product Designer'],
  'People & Operations': ['People Operations Manager', 'Technical Recruiter'],
  'Finance & Legal': ['Finance Controller', 'Compliance Analyst'],
  'Customer Success': ['Director of Customer Success', 'Solutions Consultant'],
};

const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || 'Employee@123';

const EMPLOYEES_DATA = [
  {
    employeeId: 'EMP-1001',
    firstName: 'Aarav',
    lastName: 'Sharma',
    email: 'aarav.sharma@company.com',
    phone: '+1 415 555 0112',
    department: 'Engineering',
    designation: 'VP of Engineering',
    officeLocation: 'San Francisco HQ',
    joiningDate: '2021-03-10',
    bio: 'Leads global engineering execution, architecture standards, and platform reliability initiatives.',
    skills: ['System Architecture', 'Engineering Leadership', 'Distributed Systems', 'Cloud Strategy'],
    status: 'active',
  },
  {
    employeeId: 'EMP-1002',
    firstName: 'Elena',
    lastName: 'Rostova',
    email: 'elena.rostova@company.com',
    phone: '+1 415 555 0124',
    department: 'Engineering',
    designation: 'Staff Software Engineer',
    managerEmployeeId: 'EMP-1001',
    officeLocation: 'New York Hub',
    joiningDate: '2021-08-16',
    bio: 'Focuses on core API infrastructure, observability pipelines, and developer tooling.',
    skills: ['Node.js', 'MongoDB', 'TypeScript', 'Kubernetes', 'GraphQL'],
    status: 'active',
  },
  {
    employeeId: 'EMP-1003',
    firstName: 'Marcus',
    lastName: 'Vance',
    email: 'marcus.vance@company.com',
    phone: '+1 415 555 0137',
    department: 'Product & Design',
    designation: 'Head of Design',
    officeLocation: 'San Francisco HQ',
    joiningDate: '2022-01-12',
    bio: 'Oversees product design language, accessibility standards, and UX research.',
    skills: ['Design Systems', 'Figma', 'Accessibility', 'User Research'],
    status: 'active',
  },
  {
    employeeId: 'EMP-1004',
    firstName: 'Priya',
    lastName: 'Nair',
    email: 'priya.nair@company.com',
    phone: '+1 415 555 0149',
    department: 'Engineering',
    designation: 'Senior Software Engineer',
    managerEmployeeId: 'EMP-1002',
    officeLocation: 'Bengaluru Studio',
    joiningDate: '2022-05-02',
    bio: 'Builds resilient backend services, authentication flows, and high-throughput search APIs.',
    skills: ['Express.js', 'MongoDB', 'Redis', 'Microservices', 'REST APIs'],
    status: 'active',
  },
  {
    employeeId: 'EMP-1005',
    firstName: 'Liam',
    lastName: 'OConnor',
    email: 'liam.oconnor@company.com',
    phone: '+1 415 555 0153',
    department: 'Engineering',
    designation: 'Frontend Engineer',
    managerEmployeeId: 'EMP-1002',
    officeLocation: 'London Office',
    joiningDate: '2023-02-20',
    bio: 'Crafts accessible React interfaces, component libraries, and responsive layouts.',
    skills: ['React', 'Tailwind CSS', 'JavaScript', 'Vite', 'WCAG'],
    status: 'active',
  },
  {
    employeeId: 'EMP-1006',
    firstName: 'Sophia',
    lastName: 'Chen',
    email: 'sophia.chen@company.com',
    phone: '+1 415 555 0161',
    department: 'Product & Design',
    designation: 'Senior Product Manager',
    managerEmployeeId: 'EMP-1003',
    officeLocation: 'San Francisco HQ',
    joiningDate: '2022-09-14',
    bio: 'Drives roadmap discovery and cross-functional delivery for internal enterprise tools.',
    skills: ['Product Strategy', 'Roadmapping', 'SQL', 'Customer Discovery'],
    status: 'active',
  },
  {
    employeeId: 'EMP-1007',
    firstName: 'Noah',
    lastName: 'Alvarez',
    email: 'noah.alvarez@company.com',
    phone: '+1 415 555 0175',
    department: 'People & Operations',
    designation: 'People Operations Manager',
    officeLocation: 'Austin Hub',
    joiningDate: '2022-04-04',
    bio: 'Designs onboarding programs, workplace policies, and global employee engagement initiatives.',
    skills: ['HR Operations', 'Onboarding', 'Policy Design', 'Employee Relations'],
    status: 'active',
  },
  {
    employeeId: 'EMP-1008',
    firstName: 'Hannah',
    lastName: 'Kim',
    email: 'hannah.kim@company.com',
    phone: '+1 415 555 0182',
    department: 'Product & Design',
    designation: 'Product Designer',
    managerEmployeeId: 'EMP-1003',
    officeLocation: 'New York Hub',
    joiningDate: '2023-06-19',
    bio: 'Specializes in data-dense enterprise workflows, prototyping, and visual craft.',
    skills: ['UI Design', 'Prototyping', 'Design Tokens', 'Figma'],
    status: 'active',
  },
  {
    employeeId: 'EMP-1009',
    firstName: 'Daniel',
    lastName: 'Brooks',
    email: 'daniel.brooks@company.com',
    phone: '+1 415 555 0190',
    department: 'Finance & Legal',
    designation: 'Finance Controller',
    officeLocation: 'New York Hub',
    joiningDate: '2021-11-08',
    bio: 'Manages corporate accounting, audit readiness, and multi-region financial reporting.',
    skills: ['FP&A', 'GAAP', 'Budgeting', 'Risk Management'],
    status: 'active',
  },
  {
    employeeId: 'EMP-1010',
    firstName: 'Meera',
    lastName: 'Patel',
    email: 'meera.patel@company.com',
    phone: '+1 415 555 0204',
    department: 'Customer Success',
    designation: 'Director of Customer Success',
    officeLocation: 'London Office',
    joiningDate: '2022-02-07',
    bio: 'Partners with enterprise customers to ensure smooth rollouts and measurable adoption.',
    skills: ['Enterprise Onboarding', 'Account Strategy', 'Executive Enablement'],
    status: 'active',
  },
  {
    employeeId: 'EMP-1011',
    firstName: 'Lucas',
    lastName: 'Meyer',
    email: 'lucas.meyer@company.com',
    phone: '+1 415 555 0218',
    department: 'Engineering',
    designation: 'DevOps Engineer',
    managerEmployeeId: 'EMP-1001',
    officeLocation: 'Remote - Berlin',
    joiningDate: '2023-09-04',
    bio: 'Maintains CI/CD pipelines, infrastructure-as-code, and cloud security posture.',
    skills: ['AWS', 'Terraform', 'Docker', 'GitHub Actions', 'Prometheus'],
    status: 'active',
  },
  {
    employeeId: 'EMP-1012',
    firstName: 'Olivia',
    lastName: 'Grant',
    email: 'olivia.grant@company.com',
    phone: '+1 415 555 0226',
    department: 'People & Operations',
    designation: 'Technical Recruiter',
    managerEmployeeId: 'EMP-1007',
    officeLocation: 'Austin Hub',
    joiningDate: '2024-01-15',
    bio: 'Leads full-cycle technical hiring across engineering, product, and design teams.',
    skills: ['Talent Sourcing', 'Structured Interviewing', 'Employer Branding'],
    status: 'inactive',
  },
];

const seedDemoData = async () => {
  await seedAdminAccount();

  const deptMap = {};
  for (const deptData of DEPARTMENTS_DATA) {
    let dept = await Department.findOne({ name: deptData.name });
    if (!dept) {
      dept = await Department.create(deptData);
    }
    deptMap[deptData.name] = dept;
  }

  const desigMap = {};
  for (const [deptName, names] of Object.entries(DESIGNATIONS_BY_DEPT)) {
    const dept = deptMap[deptName];
    for (const name of names) {
      let desig = await Designation.findOne({ name, departmentId: dept._id });
      if (!desig) {
        desig = await Designation.create({ name, departmentId: dept._id });
      }
      desigMap[`${deptName}:${name}`] = desig;
    }
  }

  const empByCode = {};
  for (const item of EMPLOYEES_DATA) {
    let user = await User.findOne({ email: item.email });
    if (!user) {
      user = await User.create({
        email: item.email,
        password: DEMO_PASSWORD,
        role: 'employee',
        isActive: item.status === 'active',
      });
    }

    let emp = await Employee.findOne({ employeeId: item.employeeId });
    if (!emp) {
      emp = await Employee.create({
        employeeId: item.employeeId,
        userId: user._id,
        firstName: item.firstName,
        lastName: item.lastName,
        email: item.email,
        phone: item.phone,
        departmentId: deptMap[item.department]._id,
        designationId: desigMap[`${item.department}:${item.designation}`]._id,
        joiningDate: new Date(item.joiningDate),
        officeLocation: item.officeLocation,
        bio: item.bio,
        skills: item.skills,
        status: item.status,
      });
    }
    empByCode[item.employeeId] = emp;
  }

  // Assign reporting managers in second pass
  for (const item of EMPLOYEES_DATA) {
    if (item.managerEmployeeId && empByCode[item.managerEmployeeId]) {
      await Employee.updateOne(
        { employeeId: item.employeeId },
        { $set: { managerId: empByCode[item.managerEmployeeId]._id } }
      );
    }
  }

  console.log(`Seeded ${Object.keys(deptMap).length} departments and ${EMPLOYEES_DATA.length} demo employees.`);
};

connectDatabase()
  .then(() => seedDemoData())
  .then(() => {
    console.log('Demo seed completed.');
    return mongoose.disconnect();
  })
  .catch((err) => {
    console.error('Demo seed failed:', err.message);
    process.exit(1);
  });
