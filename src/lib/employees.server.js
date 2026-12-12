// File: src/lib/employees.server.js
// Description: Syncs system Users into Employee records automatically and promotes Employees to Users on demand.

import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';

// Function: syncUserToEmployee
// Automatically ensures a User record has a linked Employee profile (one-way Users -> Employees).
export async function syncUserToEmployee(user) {
  if (!user?.id) return null;

  const existingByUser = await prisma.employee.findUnique({
    where: { userId: user.id },
  });

  const employeeStatus = user.status === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE';

  if (existingByUser) {
    return prisma.employee.update({
      where: { id: existingByUser.id },
      data: {
        employeeName: user.fullName,
        contactNumber: user.phone || existingByUser.contactNumber,
        officeEmail: user.email || existingByUser.officeEmail,
        status: employeeStatus,
      },
    });
  }

  // Check if an unlinked Employee already exists with the same employeeCode (idNo) or officeEmail
  const existingMatch = await prisma.employee.findFirst({
    where: {
      OR: [
        ...(user.idNo ? [{ employeeCode: user.idNo }] : []),
        ...(user.email ? [{ officeEmail: user.email }] : []),
      ],
    },
  });

  if (existingMatch) {
    return prisma.employee.update({
      where: { id: existingMatch.id },
      data: {
        userId: user.id,
        employeeName: existingMatch.employeeName || user.fullName,
        contactNumber: existingMatch.contactNumber || user.phone || '',
        officeEmail: existingMatch.officeEmail || user.email || '',
      },
    });
  }

  return prisma.employee.create({
    data: {
      employeeCode: user.idNo || `EMP-${user.id.slice(-4).toUpperCase()}`,
      employeeName: user.fullName,
      company: '',
      department: '',
      section: '',
      designation: user.role === 'ADMIN' ? 'Administrator' : 'Staff',
      contactNumber: user.phone || '',
      personalEmail: '',
      officeEmail: user.email || '',
      joiningDate: user.createdAt ? new Date(user.createdAt) : new Date(),
      status: employeeStatus,
      userId: user.id,
    },
  });
}

// Function: syncAllUsersToEmployees
// Backfills any existing Users into Employees without creating Users for standalone Employees.
export async function syncAllUsersToEmployees() {
  const usersWithoutEmployee = await prisma.user.findMany({
    where: { employee: null },
  });

  for (const user of usersWithoutEmployee) {
    await syncUserToEmployee(user);
  }
}

// Function: promoteEmployeeToUser
// Creates a login User account from an Employee record ONLY when explicitly requested.
export async function promoteEmployeeToUser(employeeId, { password, role = 'USER' }) {
  const employee = await prisma.employee.findUnique({
    where: { id: employeeId },
  });

  if (!employee) {
    throw new Error('Employee record not found.');
  }

  if (employee.userId) {
    throw new Error('This employee already has a system user account.');
  }

  const loginEmail = (employee.officeEmail || employee.personalEmail || '').trim().toLowerCase();
  if (!loginEmail) {
    throw new Error('Employee must have an Office Email or Personal Email before creating a login account.');
  }

  const phone = (employee.contactNumber || '').trim();
  if (!phone) {
    throw new Error('Employee must have a Contact Number before creating a login account.');
  }

  const idNo = (employee.employeeCode || '').trim();
  if (!idNo) {
    throw new Error('Employee Code is required to create a login account.');
  }

  const plainPassword = String(password || '').trim();
  if (plainPassword.length < 6) {
    throw new Error('Temporary password must be at least 6 characters.');
  }

  const hashedPassword = await bcrypt.hash(plainPassword, 10);

  const createdUser = await prisma.user.create({
    data: {
      fullName: employee.employeeName,
      email: loginEmail,
      phone,
      idNo,
      password: hashedPassword,
      role: role || 'USER',
      status: employee.status === 'ACTIVE' ? 'ACTIVE' : 'PENDING',
    },
  });

  await prisma.employee.update({
    where: { id: employee.id },
    data: { userId: createdUser.id },
  });

  return createdUser;
}