import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import type { UserRole } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const { name, email, password, role } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const db = getDb();
    
    // Check if user already exists
    const existingUser = db.getUserByEmail(email);
    if (existingUser) {
      return NextResponse.json({ error: 'User already exists' }, { status: 400 });
    }

    // Only allow Employee and ProjectManager roles for registration
    // Admin must be created manually or by existing admin
    const allowedRoles: UserRole[] = ['Employee', 'ProjectManager'];
    const userRole = allowedRoles.includes(role) ? role : 'Employee';

    const user = db.createUser({
      email,
      name,
      password, // In production, hash this password
      role: userRole,
    });

    // Create employee record if not admin
    if (userRole !== 'Admin') {
      db.createEmployee({
        userId: user.id,
        name: user.name,
        email: user.email,
        role: userRole === 'ProjectManager' ? 'Project Manager' : 'Developer',
        department: 'General',
        skills: [],
        availability: {
          workingHours: { start: '09:00', end: '17:00' },
          daysOff: [],
        },
        status: 'Active',
      });
    }

    return NextResponse.json({ success: true, user: { id: user.id, email: user.email } }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
  }
}

