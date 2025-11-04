import type {
  User,
  Project,
  Task,
  Employee,
  Assignment,
  Activity,
  UserRole,
  ProjectStatus,
  TaskStatus,
  TaskPriority,
  EmployeeStatus,
} from './types';

// In-memory data store
class DataStore {
  private users: Map<string, User> = new Map();
  private projects: Map<string, Project> = new Map();
  private tasks: Map<string, Task> = new Map();
  private employees: Map<string, Employee> = new Map();
  private assignments: Map<string, Assignment> = new Map();
  private activities: Activity[] = [];

  constructor() {
    this.loadFromStorage();
    if (this.users.size === 0) {
      this.seedData();
    }
  }

  // Load from localStorage
  private loadFromStorage() {
    if (typeof window === 'undefined') return;

    try {
      const usersData = localStorage.getItem('rm_users');
      const projectsData = localStorage.getItem('rm_projects');
      const tasksData = localStorage.getItem('rm_tasks');
      const employeesData = localStorage.getItem('rm_employees');
      const assignmentsData = localStorage.getItem('rm_assignments');
      const activitiesData = localStorage.getItem('rm_activities');

      if (usersData) {
        const users = JSON.parse(usersData);
        this.users = new Map(users);
      }
      if (projectsData) {
        const projects = JSON.parse(projectsData);
        this.projects = new Map(projects);
      }
      if (tasksData) {
        const tasks = JSON.parse(tasksData);
        this.tasks = new Map(tasks);
      }
      if (employeesData) {
        const employees = JSON.parse(employeesData);
        this.employees = new Map(employees);
      }
      if (assignmentsData) {
        const assignments = JSON.parse(assignmentsData);
        this.assignments = new Map(assignments);
      }
      if (activitiesData) {
        this.activities = JSON.parse(activitiesData);
      }
    } catch (error) {
      console.error('Error loading from storage:', error);
    }
  }

  // Save to localStorage
  private saveToStorage() {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem('rm_users', JSON.stringify(Array.from(this.users.entries())));
      localStorage.setItem('rm_projects', JSON.stringify(Array.from(this.projects.entries())));
      localStorage.setItem('rm_tasks', JSON.stringify(Array.from(this.tasks.entries())));
      localStorage.setItem('rm_employees', JSON.stringify(Array.from(this.employees.entries())));
      localStorage.setItem('rm_assignments', JSON.stringify(Array.from(this.assignments.entries())));
      localStorage.setItem('rm_activities', JSON.stringify(this.activities));
    } catch (error) {
      console.error('Error saving to storage:', error);
    }
  }

  // Seed initial data
  private seedData() {
    const now = new Date().toISOString();

    // Seed users
    const adminUser: User = {
      id: 'user_1',
      email: 'admin@example.com',
      name: 'Admin User',
      role: 'Admin',
      password: 'admin123',
      createdAt: now,
    };

    const pmUser: User = {
      id: 'user_2',
      email: 'pm@example.com',
      name: 'Project Manager',
      role: 'ProjectManager',
      password: 'pm123',
      createdAt: now,
    };

    const empUser: User = {
      id: 'user_3',
      email: 'employee@example.com',
      name: 'John Employee',
      role: 'Employee',
      password: 'emp123',
      createdAt: now,
    };

    this.users.set(adminUser.id, adminUser);
    this.users.set(pmUser.id, pmUser);
    this.users.set(empUser.id, empUser);

    // Seed employees
    const employee1: Employee = {
      id: 'emp_1',
      userId: empUser.id,
      name: 'John Employee',
      email: empUser.email,
      role: 'Senior Developer',
      department: 'Engineering',
      skills: ['React', 'TypeScript', 'Node.js'],
      hourlyRate: 75,
      availability: {
        workingHours: { start: '09:00', end: '17:00' },
        daysOff: [],
      },
      status: 'Active',
      createdAt: now,
      updatedAt: now,
    };

    const employee2: Employee = {
      id: 'emp_2',
      userId: pmUser.id,
      name: 'Project Manager',
      email: pmUser.email,
      role: 'Project Manager',
      department: 'Management',
      skills: ['Project Management', 'Agile', 'Scrum'],
      hourlyRate: 100,
      availability: {
        workingHours: { start: '09:00', end: '17:00' },
        daysOff: [],
      },
      status: 'Active',
      createdAt: now,
      updatedAt: now,
    };

    this.employees.set(employee1.id, employee1);
    this.employees.set(employee2.id, employee2);

    // Seed projects
    const project1: Project = {
      id: 'proj_1',
      name: 'Website Redesign',
      description: 'Complete redesign of company website',
      status: 'Active',
      startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
      projectManagerId: pmUser.id,
      budget: 50000,
      tags: ['web', 'design', 'frontend'],
      createdAt: now,
      updatedAt: now,
    };

    this.projects.set(project1.id, project1);

    // Seed tasks
    const task1: Task = {
      id: 'task_1',
      title: 'Design Homepage',
      description: 'Create new homepage design',
      projectId: project1.id,
      assigneeId: employee1.id,
      status: 'In Progress',
      priority: 'High',
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      estimatedHours: 40,
      actualHours: 20,
      dependencies: [],
      tags: ['design', 'frontend'],
      createdAt: now,
      updatedAt: now,
    };

    const task2: Task = {
      id: 'task_2',
      title: 'Implement Responsive Layout',
      description: 'Make homepage responsive',
      projectId: project1.id,
      assigneeId: employee1.id,
      status: 'Todo',
      priority: 'Medium',
      dueDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(),
      estimatedHours: 30,
      dependencies: [task1.id],
      tags: ['development', 'responsive'],
      createdAt: now,
      updatedAt: now,
    };

    this.tasks.set(task1.id, task1);
    this.tasks.set(task2.id, task2);

    // Seed assignments
    const assignment1: Assignment = {
      id: 'assign_1',
      projectId: project1.id,
      employeeId: employee1.id,
      role: 'Lead Developer',
      startDate: project1.startDate,
      endDate: project1.endDate,
      allocationPercentage: 80,
      createdAt: now,
      updatedAt: now,
    };

    this.assignments.set(assignment1.id, assignment1);

    // Seed activities
    this.activities.push(
      {
        id: 'act_1',
        type: 'project_created',
        userId: pmUser.id,
        entityId: project1.id,
        entityType: 'project',
        description: 'Created project "Website Redesign"',
        createdAt: now,
      },
      {
        id: 'act_2',
        type: 'task_created',
        userId: pmUser.id,
        entityId: task1.id,
        entityType: 'task',
        description: 'Created task "Design Homepage"',
        createdAt: now,
      }
    );

    this.saveToStorage();
  }

  // User methods
  getUserById(id: string): User | undefined {
    return this.users.get(id);
  }

  getUserByEmail(email: string): User | undefined {
    return Array.from(this.users.values()).find((u) => u.email === email);
  }

  getAllUsers(): User[] {
    return Array.from(this.users.values());
  }

  createUser(user: Omit<User, 'id' | 'createdAt'>): User {
    const newUser: User = {
      ...user,
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
    };
    this.users.set(newUser.id, newUser);
    this.saveToStorage();
    return newUser;
  }

  updateUser(id: string, updates: Partial<User>): User | undefined {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = { ...user, ...updates };
    this.users.set(id, updated);
    this.saveToStorage();
    return updated;
  }

  deleteUser(id: string): boolean {
    const deleted = this.users.delete(id);
    if (deleted) this.saveToStorage();
    return deleted;
  }

  // Project methods
  getProjectById(id: string): Project | undefined {
    return this.projects.get(id);
  }

  getAllProjects(): Project[] {
    return Array.from(this.projects.values());
  }

  getProjectsByManager(managerId: string): Project[] {
    return Array.from(this.projects.values()).filter((p) => p.projectManagerId === managerId);
  }

  createProject(project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Project {
    const now = new Date().toISOString();
    const newProject: Project = {
      ...project,
      id: `proj_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: now,
      updatedAt: now,
    };
    this.projects.set(newProject.id, newProject);
    this.addActivity({
      type: 'project_created',
      userId: project.projectManagerId,
      entityId: newProject.id,
      entityType: 'project',
      description: `Created project "${newProject.name}"`,
    });
    this.saveToStorage();
    return newProject;
  }

  updateProject(id: string, updates: Partial<Project>): Project | undefined {
    const project = this.projects.get(id);
    if (!project) return undefined;
    const updated = { ...project, ...updates, updatedAt: new Date().toISOString() };
    this.projects.set(id, updated);
    this.addActivity({
      type: 'project_updated',
      userId: updated.projectManagerId,
      entityId: id,
      entityType: 'project',
      description: `Updated project "${updated.name}"`,
    });
    this.saveToStorage();
    return updated;
  }

  deleteProject(id: string): boolean {
    const deleted = this.projects.delete(id);
    if (deleted) this.saveToStorage();
    return deleted;
  }

  // Task methods
  getTaskById(id: string): Task | undefined {
    return this.tasks.get(id);
  }

  getAllTasks(): Task[] {
    return Array.from(this.tasks.values());
  }

  getTasksByProject(projectId: string): Task[] {
    return Array.from(this.tasks.values()).filter((t) => t.projectId === projectId);
  }

  getTasksByAssignee(assigneeId: string): Task[] {
    return Array.from(this.tasks.values()).filter((t) => t.assigneeId === assigneeId);
  }

  createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Task {
    const now = new Date().toISOString();
    const newTask: Task = {
      ...task,
      id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: now,
      updatedAt: now,
    };
    this.tasks.set(newTask.id, newTask);
    const project = this.projects.get(newTask.projectId);
    this.addActivity({
      type: 'task_created',
      userId: project?.projectManagerId || '',
      entityId: newTask.id,
      entityType: 'task',
      description: `Created task "${newTask.title}"`,
    });
    this.saveToStorage();
    return newTask;
  }

  updateTask(id: string, updates: Partial<Task>): Task | undefined {
    const task = this.tasks.get(id);
    if (!task) return undefined;
    const updated = { ...task, ...updates, updatedAt: new Date().toISOString() };
    this.tasks.set(id, updated);

    if (updates.status === 'Done' && task.status !== 'Done') {
      this.addActivity({
        type: 'task_completed',
        userId: updated.assigneeId || '',
        entityId: id,
        entityType: 'task',
        description: `Completed task "${updated.title}"`,
      });
    }

    this.saveToStorage();
    return updated;
  }

  deleteTask(id: string): boolean {
    const deleted = this.tasks.delete(id);
    if (deleted) this.saveToStorage();
    return deleted;
  }

  // Employee methods
  getEmployeeById(id: string): Employee | undefined {
    return this.employees.get(id);
  }

  getEmployeeByUserId(userId: string): Employee | undefined {
    return Array.from(this.employees.values()).find((e) => e.userId === userId);
  }

  getAllEmployees(): Employee[] {
    return Array.from(this.employees.values());
  }

  createEmployee(employee: Omit<Employee, 'id' | 'createdAt' | 'updatedAt'>): Employee {
    const now = new Date().toISOString();
    const newEmployee: Employee = {
      ...employee,
      id: `emp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: now,
      updatedAt: now,
    };
    this.employees.set(newEmployee.id, newEmployee);
    this.saveToStorage();
    return newEmployee;
  }

  updateEmployee(id: string, updates: Partial<Employee>): Employee | undefined {
    const employee = this.employees.get(id);
    if (!employee) return undefined;
    const updated = { ...employee, ...updates, updatedAt: new Date().toISOString() };
    this.employees.set(id, updated);
    this.saveToStorage();
    return updated;
  }

  deleteEmployee(id: string): boolean {
    const deleted = this.employees.delete(id);
    if (deleted) this.saveToStorage();
    return deleted;
  }

  // Assignment methods
  getAssignmentById(id: string): Assignment | undefined {
    return this.assignments.get(id);
  }

  getAllAssignments(): Assignment[] {
    return Array.from(this.assignments.values());
  }

  getAssignmentsByProject(projectId: string): Assignment[] {
    return Array.from(this.assignments.values()).filter((a) => a.projectId === projectId);
  }

  getAssignmentsByEmployee(employeeId: string): Assignment[] {
    return Array.from(this.assignments.values()).filter((a) => a.employeeId === employeeId);
  }

  createAssignment(assignment: Omit<Assignment, 'id' | 'createdAt' | 'updatedAt'>): Assignment {
    const now = new Date().toISOString();
    const newAssignment: Assignment = {
      ...assignment,
      id: `assign_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: now,
      updatedAt: now,
    };
    this.assignments.set(newAssignment.id, newAssignment);
    const employee = this.employees.get(newAssignment.employeeId);
    this.addActivity({
      type: 'employee_assigned',
      userId: employee?.userId || '',
      entityId: newAssignment.id,
      entityType: 'assignment',
      description: `Assigned ${employee?.name || 'employee'} to project`,
    });
    this.saveToStorage();
    return newAssignment;
  }

  updateAssignment(id: string, updates: Partial<Assignment>): Assignment | undefined {
    const assignment = this.assignments.get(id);
    if (!assignment) return undefined;
    const updated = { ...assignment, ...updates, updatedAt: new Date().toISOString() };
    this.assignments.set(id, updated);
    this.saveToStorage();
    return updated;
  }

  deleteAssignment(id: string): boolean {
    const deleted = this.assignments.delete(id);
    if (deleted) this.saveToStorage();
    return deleted;
  }

  // Activity methods
  getAllActivities(): Activity[] {
    return [...this.activities].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  getActivitiesByUser(userId: string): Activity[] {
    return this.getAllActivities().filter((a) => a.userId === userId);
  }

  getRecentActivities(limit: number = 10): Activity[] {
    return this.getAllActivities().slice(0, limit);
  }

  private addActivity(activity: Omit<Activity, 'id' | 'createdAt'>): void {
    const newActivity: Activity = {
      ...activity,
      id: `act_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
    };
    this.activities.unshift(newActivity);
    // Keep only last 1000 activities
    if (this.activities.length > 1000) {
      this.activities = this.activities.slice(0, 1000);
    }
    this.saveToStorage();
  }

  // Analytics helpers
  getProjectStats() {
    const projects = this.getAllProjects();
    return {
      total: projects.length,
      byStatus: {
        Planning: projects.filter((p) => p.status === 'Planning').length,
        Active: projects.filter((p) => p.status === 'Active').length,
        'On Hold': projects.filter((p) => p.status === 'On Hold').length,
        Completed: projects.filter((p) => p.status === 'Completed').length,
        Cancelled: projects.filter((p) => p.status === 'Cancelled').length,
      },
    };
  }

  getTaskStats() {
    const tasks = this.getAllTasks();
    return {
      total: tasks.length,
      byStatus: {
        Todo: tasks.filter((t) => t.status === 'Todo').length,
        'In Progress': tasks.filter((t) => t.status === 'In Progress').length,
        Review: tasks.filter((t) => t.status === 'Review').length,
        Done: tasks.filter((t) => t.status === 'Done').length,
      },
      byPriority: {
        Low: tasks.filter((t) => t.priority === 'Low').length,
        Medium: tasks.filter((t) => t.priority === 'Medium').length,
        High: tasks.filter((t) => t.priority === 'High').length,
        Urgent: tasks.filter((t) => t.priority === 'Urgent').length,
      },
    };
  }

  getResourceUtilization() {
    const employees = this.getAllEmployees();
    const assignments = this.getAllAssignments();
    
    return employees.map((emp) => {
      const empAssignments = assignments.filter((a) => a.employeeId === emp.id);
      const totalAllocation = empAssignments.reduce((sum, a) => sum + a.allocationPercentage, 0);
      return {
        employeeId: emp.id,
        employeeName: emp.name,
        totalAllocation,
        assignmentCount: empAssignments.length,
      };
    });
  }
}

// Singleton instance
let dbInstance: DataStore | null = null;

export function getDb(): DataStore {
  if (typeof window !== 'undefined') {
    if (!dbInstance) {
      dbInstance = new DataStore();
    }
    return dbInstance;
  }
  // Server-side: create a new instance each time (no persistence)
  return new DataStore();
}

