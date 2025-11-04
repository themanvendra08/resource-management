import type { UserRole } from './types';

export function hasPermission(userRole: UserRole, requiredRole: UserRole | UserRole[]): boolean {
  const roleHierarchy: Record<UserRole, number> = {
    Admin: 3,
    ProjectManager: 2,
    Employee: 1,
  };

  const userLevel = roleHierarchy[userRole];
  
  if (Array.isArray(requiredRole)) {
    return requiredRole.some((role) => roleHierarchy[role] <= userLevel);
  }
  
  return roleHierarchy[requiredRole] <= userLevel;
}

export function canManageUsers(userRole: UserRole): boolean {
  return userRole === 'Admin';
}

export function canManageProjects(userRole: UserRole): boolean {
  return userRole === 'Admin' || userRole === 'ProjectManager';
}

export function canManageEmployees(userRole: UserRole): boolean {
  return userRole === 'Admin' || userRole === 'ProjectManager';
}

export function canAssignTasks(userRole: UserRole): boolean {
  return userRole === 'Admin' || userRole === 'ProjectManager';
}

export function canViewAllData(userRole: UserRole): boolean {
  return userRole === 'Admin' || userRole === 'ProjectManager';
}

