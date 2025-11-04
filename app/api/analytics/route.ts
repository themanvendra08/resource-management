import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const db = getDb();
    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get('type');

    if (type === 'projects') {
      return NextResponse.json(db.getProjectStats());
    }
    
    if (type === 'tasks') {
      return NextResponse.json(db.getTaskStats());
    }
    
    if (type === 'utilization') {
      return NextResponse.json(db.getResourceUtilization());
    }

    // Return all analytics
    return NextResponse.json({
      projects: db.getProjectStats(),
      tasks: db.getTaskStats(),
      employees: db.getAllEmployees().length,
      utilization: db.getResourceUtilization(),
      recentActivities: db.getRecentActivities(10),
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}

