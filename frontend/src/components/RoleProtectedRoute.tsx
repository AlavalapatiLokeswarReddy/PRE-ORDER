import React, { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * RoleProtectedRoute protects routes based on the required role.
 * requiredRole: "student" | "staff"
 * It renders its children when the user has the appropriate authentication and role,
 * otherwise redirects to the appropriate login page.
 */
interface Props {
  requiredRole: 'student' | 'staff';
  children?: ReactNode;
}

export const RoleProtectedRoute: React.FC<Props> = ({ requiredRole, children }) => {
  const { isStudentAuthenticated, isStaffAuthenticated } = useAuth();
  const location = useLocation();

  if (requiredRole === 'student') {
    if (!isStudentAuthenticated) {
      return <Navigate to="/student/auth" state={{ from: location }} replace />;
    }
    return <>{children}</>;
  }

  // staff role
  if (!isStaffAuthenticated) {
    return <Navigate to="/staff/login" state={{ from: location }} replace />;
  }
  return <>{children}</>;
};
