import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ allowedRole, children }) {
  const { user, isAuthenticated, openAuthModal } = useAuth();

  useEffect(() => {
    if (!isAuthenticated || (allowedRole && user?.role !== allowedRole)) {
      openAuthModal(allowedRole || 'buyer');
    }
  }, [isAuthenticated, allowedRole, user, openAuthModal]);

  if (!isAuthenticated || (allowedRole && user?.role !== allowedRole)) {
    return <Navigate to="/" replace />;
  }

  return children;
}