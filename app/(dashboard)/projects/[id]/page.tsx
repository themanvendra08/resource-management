'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Edit, ArrowLeft, Plus, Users, CheckSquare } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import type { Project, Task, Employee, Assignment } from '@/lib/types';
import { ProjectForm } from '@/components/projects/project-form';

const statusColors: Record<string, string> = {
  Planning: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  Active: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  'On Hold': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  Completed: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300',
  Cancelled: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
};

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const projectId = params.id as string;
  const isEdit = searchParams.get('edit') === 'true';

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProject();
    fetchTasks();
    fetchAssignments();
  }, [projectId]);

  async function fetchProject() {
    try {
      const response = await fetch(`/api/projects/${projectId}`);
      if (!response.ok) throw new Error('Failed to fetch project');
      const data = await response.json();
      setProject(data);
    } catch (error) {
      toast.error('Failed to fetch project');
      router.push('/projects');
    } finally {
      setLoading(false);
    }
  }

  async function fetchTasks() {
    try {
      const response = await fetch(`/api/tasks?projectId=${projectId}`);
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error('Failed to fetch tasks');
    }
  }

  async function fetchAssignments() {
    try {
      const response = await fetch(`/api/assignments?projectId=${projectId}`);
      const data = await response.json();
      setAssignments(data);
      
      // Fetch employee details
      const employeeIds = data.map((a: Assignment) => a.employeeId);
      const employeePromises = employeeIds.map((id: string) =>
        fetch(`/api/employees/${id}`).then((res) => res.json())
      );
      const employeeData = await Promise.all(employeePromises);
      setEmployees(employeeData);
    } catch (error) {
      console.error('Failed to fetch assignments');
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  if (!project) {
    return null;
  }

  if (isEdit) {
    return (
      <ProjectForm
        project={project}
        onSuccess={() => {
          router.push(`/projects/${projectId}`);
          fetchProject();
        }}
        onCancel={() => router.push(`/projects/${projectId}`)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/projects">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">{project.name}</h1>
            <p className="text-muted-foreground">{project.description}</p>
          </div>
        </div>
        <div className="flex space-x-2">
          <Link href={`/projects/${projectId}?edit=true`}>
            <Button variant="outline">
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Button>
          </Link>
          <Link href={`/tasks/new?projectId=${projectId}`}>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Task
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge className={statusColors[project.status] || ''}>
              {project.status}
            </Badge>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm">
              <p>{format(new Date(project.startDate), 'MMM dd, yyyy')}</p>
              <p className="text-muted-foreground">to</p>
              <p>{format(new Date(project.endDate), 'MMM dd, yyyy')}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Budget</CardTitle>
          </CardHeader>
          <CardContent>
            {project.budget ? (
              <p className="text-2xl font-bold">
                ${project.budget.toLocaleString()}
              </p>
            ) : (
              <p className="text-muted-foreground">Not set</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="tasks" className="space-y-4">
        <TabsList>
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
          <TabsTrigger value="overview">Overview</TabsTrigger>
        </TabsList>

        <TabsContent value="tasks" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Tasks</CardTitle>
                  <CardDescription>
                    {tasks.length} task{tasks.length !== 1 ? 's' : ''} in this project
                  </CardDescription>
                </div>
                <Link href={`/tasks/new?projectId=${projectId}`}>
                  <Button size="sm">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Task
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {tasks.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No tasks yet. Create one to get started.
                </p>
              ) : (
                <div className="space-y-2">
                  {tasks.map((task) => (
                    <Link
                      key={task.id}
                      href={`/tasks/${task.id}`}
                      className="block p-4 border rounded-lg hover:bg-accent transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium">{task.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            {task.description}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">{task.status}</Badge>
                          <Badge variant="secondary">{task.priority}</Badge>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="team" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Team Members</CardTitle>
                  <CardDescription>
                    {assignments.length} member{assignments.length !== 1 ? 's' : ''} assigned
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {employees.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No team members assigned yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {assignments.map((assignment) => {
                    const employee = employees.find((e) => e.id === assignment.employeeId);
                    if (!employee) return null;
                    return (
                      <div
                        key={assignment.id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div>
                          <h3 className="font-medium">{employee.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {assignment.role} • {assignment.allocationPercentage}% allocation
                          </p>
                        </div>
                        <Badge variant="outline">{employee.department}</Badge>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Project Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-medium mb-2">Description</h3>
                <p className="text-muted-foreground">{project.description}</p>
              </div>
              {project.tags && project.tags.length > 0 && (
                <div>
                  <h3 className="font-medium mb-2">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

