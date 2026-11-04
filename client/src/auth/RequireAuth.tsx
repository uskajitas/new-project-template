import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useAppUser } from '../auth/UserContext';

const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { user, isLoading: userLoading } = useAppUser();

  if (authLoading || userLoading) {
    return <div style={{ padding: 40, opacity: 0.6 }}>Loading…</div>;
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  // Email allowlist: if the server refused the login (returned 403), `user`
  // will be null. Bounce to /login with a flag.
  if (!user) {
    return <Navigate to="/login?denied=1" replace />;
  }
  return <>{children}</>;
};

export default RequireAuth;
