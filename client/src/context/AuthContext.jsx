import React, { createContext, useState, useEffect, useContext } from 'react';

export const AuthContext = createContext({
  user: null,
  role: 'user',
  setUser: () => {},
  setRole: () => {},
  logout: () => {},
});

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState('user');

  useEffect(() => {
    // Try to load user from localStorage on mount
    const stored = localStorage.getItem('wishu_user');
    if (stored) {
      const parsed = JSON.parse(stored);
      setUser(parsed);
      setRole(parsed.isAdmin ? 'admin' : 'user');
    }
  }, []);

  const logout = () => {
    setUser(null);
    setRole('user');
    localStorage.removeItem('wishu_user');
    localStorage.removeItem('wishu_token');
    localStorage.removeItem('wishu_avatar');
  };

  return (
    <AuthContext.Provider value={{ user, setUser, role, setRole, logout }}>
      {children}
    </AuthContext.Provider>
  );
}; 