'use client';

import { useSession } from 'next-auth/react';
import type { UserRole } from '@/lib/types';
import { hasPermission } from '@/lib/permissions';

interface RoleGuardProps {
  children: React.ReactNode;
  requiredRole: UserRole | UserRole[];
  fallback?: React.ReactNode;
}

export function RoleGuard({ children, requiredRole, fallback = null }: RoleGuardProps) {
  const { data: session } = useSession();

  if (!session?.user) {
    return fallback;
  }

  if (!hasPermission(session.user.role, requiredRole)) {
    return fallback;
  }

  return <>{children}</>;
}

