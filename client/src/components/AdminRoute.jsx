import React, { useContext, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const AdminRoute = ({ children }) => {
  const { user, role } = useContext(AuthContext);
  const location = useLocation();

  useEffect(() => {
    if (user && role !== 'admin') {
      // Show unauthorized toast
      if (window && window.toast) {
        window.toast('Unauthorized', { type: 'error' });
      }
    }
  }, [user, role]);

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (role !== 'admin') {
    return <Navigate to="/" replace />;
  }
  return children;
};

export default AdminRoute; 