import { z } from 'zod';

export const projectSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().min(1, 'Description is required'),
  status: z.enum(['Planning', 'Active', 'On Hold', 'Completed', 'Cancelled']),
  startDate: z.string(),
  endDate: z.string(),
  projectManagerId: z.string().min(1, 'Project Manager is required'),
  budget: z.number().optional(),
  tags: z.array(z.string()),
});

export const taskSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  projectId: z.string().min(1, 'Project is required'),
  assigneeId: z.string().optional(),
  status: z.enum(['Todo', 'In Progress', 'Review', 'Done']),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']),
  dueDate: z.string(),
  estimatedHours: z.number().optional(),
  dependencies: z.array(z.string()),
  tags: z.array(z.string()),
});

export const employeeSchema = z.object({
  userId: z.string().min(1, 'User is required'),
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
  role: z.string().min(1, 'Role is required'),
  department: z.string().min(1, 'Department is required'),
  skills: z.array(z.string()),
  hourlyRate: z.number().optional(),
  availability: z.object({
    workingHours: z.object({
      start: z.string(),
      end: z.string(),
    }),
    daysOff: z.array(z.string()),
  }),
  status: z.enum(['Active', 'On Leave', 'Inactive']),
});

export const assignmentSchema = z.object({
  projectId: z.string().min(1, 'Project is required'),
  employeeId: z.string().min(1, 'Employee is required'),
  role: z.string().min(1, 'Role is required'),
  startDate: z.string(),
  endDate: z.string(),
  allocationPercentage: z.number().min(0).max(100),
});

