export type UserRole = 'Admin' | 'ProjectManager' | 'Employee';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  image?: string;
  createdAt: string;
  password?: string; // Only for mock auth
}

export type ProjectStatus = 'Planning' | 'Active' | 'On Hold' | 'Completed' | 'Cancelled';

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  startDate: string;
  endDate: string;
  projectManagerId: string;
  budget?: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export type TaskStatus = 'Todo' | 'In Progress' | 'Review' | 'Done';
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface Task {
  id: string;
  title: string;
  description: string;
  projectId: string;
  assigneeId?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  estimatedHours?: number;
  actualHours?: number;
  dependencies: string[];
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export type EmployeeStatus = 'Active' | 'On Leave' | 'Inactive';

export interface Employee {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: string;
  department: string;
  skills: string[];
  hourlyRate?: number;
  availability: {
    workingHours: { start: string; end: string };
    daysOff: string[];
  };
  status: EmployeeStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Assignment {
  id: string;
  projectId: string;
  employeeId: string;
  role: string; // e.g., "Lead", "Developer", "Designer"
  startDate: string;
  endDate: string;
  allocationPercentage: number; // 0-100
  createdAt: string;
  updatedAt: string;
}

export interface Activity {
  id: string;
  type: 'project_created' | 'task_created' | 'task_completed' | 'employee_assigned' | 'project_updated';
  userId: string;
  entityId: string;
  entityType: 'project' | 'task' | 'employee' | 'assignment';
  description: string;
  createdAt: string;
}

