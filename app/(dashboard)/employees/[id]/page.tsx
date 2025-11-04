'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Edit, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import type { Employee, Assignment, Project } from '@/lib/types';
import { format } from 'date-fns';

const statusColors: Record<string, string> = {
  Active: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  'On Leave': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  Inactive: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300',
};

export default function EmployeeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const employeeId = params.id as string;
  const isEdit = searchParams.get('edit') === 'true';

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEmployee();
    fetchAssignments();
  }, [employeeId]);

  async function fetchEmployee() {
    try {
      const response = await fetch(`/api/employees/${employeeId}`);
      if (!response.ok) throw new Error('Failed to fetch employee');
      const data = await response.json();
      setEmployee(data);
    } catch (error) {
      toast.error('Failed to fetch employee');
      router.push('/employees');
    } finally {
      setLoading(false);
    }
  }

  async function fetchAssignments() {
    try {
      const response = await fetch(`/api/assignments?employeeId=${employeeId}`);
      const data = await response.json();
      setAssignments(data);

      // Fetch project details
      const projectIds = data.map((a: Assignment) => a.projectId);
      const projectPromises = projectIds.map((id: string) =>
        fetch(`/api/projects/${id}`).then((res) => res.json())
      );
      const projectData = await Promise.all(projectPromises);
      setProjects(projectData);
    } catch (error) {
      console.error('Failed to fetch assignments');
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  if (!employee) {
    return null;
  }

  const totalAllocation = assignments.reduce((sum, a) => sum + a.allocationPercentage, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/employees">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">{employee.name}</h1>
            <p className="text-muted-foreground">{employee.email}</p>
          </div>
        </div>
        <Link href={`/employees/${employeeId}?edit=true`}>
          <Button variant="outline">
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Role</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{employee.role}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Department</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{employee.department}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge className={statusColors[employee.status] || ''}>
              {employee.status}
            </Badge>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Current Assignments</CardTitle>
          <CardDescription>
            Total allocation: {totalAllocation}%
          </CardDescription>
        </CardHeader>
        <CardContent>
          {assignments.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No current assignments
            </p>
          ) : (
            <div className="space-y-4">
              {assignments.map((assignment) => {
                const project = projects.find((p) => p.id === assignment.projectId);
                return (
                  <div
                    key={assignment.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div>
                      <Link
                        href={`/projects/${assignment.projectId}`}
                        className="font-medium hover:underline"
                      >
                        {project?.name || assignment.projectId}
                      </Link>
                      <p className="text-sm text-muted-foreground">
                        {assignment.role} • {assignment.allocationPercentage}% allocation
                      </p>
                    </div>
                    <Badge variant="outline">
                      {format(new Date(assignment.startDate), 'MMM dd')} -{' '}
                      {format(new Date(assignment.endDate), 'MMM dd, yyyy')}
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {employee.skills && employee.skills.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Skills</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {employee.skills.map((skill) => (
                <Badge key={skill} variant="secondary">
                  {skill}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

