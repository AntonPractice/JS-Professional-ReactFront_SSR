import React from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/hooks/useAuth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  const { isAuthenticated, user } = useAuth();
  const router = useRouter();

  if (typeof window === 'undefined') {
    // На сервере пропускаем, проверка будет на клиенте
    return <>{children}</>;
  }

  if (!isAuthenticated) {
    router.replace('/login');
    return null;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    router.replace('/');
    return null;
  }

  return <>{children}</>;
};