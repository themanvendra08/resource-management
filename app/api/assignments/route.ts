import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const db = getDb();
    const searchParams = request.nextUrl.searchParams;
    const projectId = searchParams.get('projectId');
    const employeeId = searchParams.get('employeeId');

    let assignments = db.getAllAssignments();

    if (projectId) {
      assignments = assignments.filter((a) => a.projectId === projectId);
    }
    if (employeeId) {
      assignments = assignments.filter((a) => a.employeeId === employeeId);
    }

    return NextResponse.json(assignments);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch assignments' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = getDb();
    const body = await request.json();
    const assignment = db.createAssignment(body);
    return NextResponse.json(assignment, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create assignment' }, { status: 500 });
  }
}

