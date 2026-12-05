import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const sessionMode = useAppStore((s) => s.sessionMode);

  if (sessionMode === 'none') {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};
