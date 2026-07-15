import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in (from local storage / session)
    const token = localStorage.getItem('access_token');
    if (token) {
      setIsAuthenticated(true);
      setUser({ username: 'Admin' }); // In a real app, decode JWT here
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    try {
      // In a real e-commerce scenario, you would securely call Keycloak via API Gateway
      // For demonstration, simulating successful auth
      if (username === 'admin' && password === 'admin') {
         localStorage.setItem('access_token', 'dummy_jwt_token_for_keycloak');
         setIsAuthenticated(true);
         setUser({ username: 'admin' });
         return true;
      }
      return false;
    } catch (error) {
      console.error("Login failed", error);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    setIsAuthenticated(false);
    setUser(null);
  };

  if (loading) return null;

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
