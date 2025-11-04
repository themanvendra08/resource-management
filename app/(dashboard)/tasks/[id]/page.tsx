'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Edit, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import type { Task, Project, Employee } from '@/lib/types';
import { TaskForm } from '@/components/tasks/task-form';

const statusColors: Record<string, string> = {
  Todo: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300',
  'In Progress': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  Review: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  Done: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
};

const priorityColors: Record<string, string> = {
  Low: 'bg-gray-100 text-gray-800',
  Medium: 'bg-blue-100 text-blue-800',
  High: 'bg-orange-100 text-orange-800',
  Urgent: 'bg-red-100 text-red-800',
};

export default function TaskDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const taskId = params.id as string;
  const isEdit = searchParams.get('edit') === 'true';

  const [task, setTask] = useState<Task | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [assignee, setAssignee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTask();
  }, [taskId]);

  async function fetchTask() {
    try {
      const response = await fetch(`/api/tasks/${taskId}`);
      if (!response.ok) throw new Error('Failed to fetch task');
      const data: Task = await response.json();
      setTask(data);

      // Fetch project
      if (data.projectId) {
        const projectResponse = await fetch(`/api/projects/${data.projectId}`);
        if (projectResponse.ok) {
          const projectData = await projectResponse.json();
          setProject(projectData);
        }
      }

      // Fetch assignee
      if (data.assigneeId) {
        const employeeResponse = await fetch(`/api/employees/${data.assigneeId}`);
        if (employeeResponse.ok) {
          const employeeData = await employeeResponse.json();
          setAssignee(employeeData);
        }
      }
    } catch (error) {
      toast.error('Failed to fetch task');
      router.push('/tasks');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  if (!task) {
    return null;
  }

  if (isEdit) {
    return (
      <TaskForm
        task={task}
        onSuccess={() => {
          router.push(`/tasks/${taskId}`);
          fetchTask();
        }}
        onCancel={() => router.push(`/tasks/${taskId}`)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/tasks">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">{task.title}</h1>
            <p className="text-muted-foreground">{task.description}</p>
          </div>
        </div>
        <Link href={`/tasks/${taskId}?edit=true`}>
          <Button variant="outline">
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge className={statusColors[task.status] || ''}>
              {task.status}
            </Badge>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Priority</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge className={priorityColors[task.priority] || ''}>
              {task.priority}
            </Badge>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Due Date</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{format(new Date(task.dueDate), 'MMM dd, yyyy')}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Project</CardTitle>
          </CardHeader>
          <CardContent>
            {project ? (
              <Link
                href={`/projects/${project.id}`}
                className="text-primary hover:underline"
              >
                {project.name}
              </Link>
            ) : (
              <p className="text-muted-foreground">No project assigned</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Assignee</CardTitle>
          </CardHeader>
          <CardContent>
            {assignee ? (
              <Link
                href={`/employees/${assignee.id}`}
                className="text-primary hover:underline"
              >
                {assignee.name}
              </Link>
            ) : (
              <p className="text-muted-foreground">Unassigned</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Time Tracking</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Estimated Hours</span>
            <span className="font-medium">
              {task.estimatedHours || 'Not set'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Actual Hours</span>
            <span className="font-medium">
              {task.actualHours || 'Not tracked'}
            </span>
          </div>
        </CardContent>
      </Card>

      {task.tags && task.tags.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Tags</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {task.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

