import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  username: string;
  fullname?: string;
}

interface StoredUser {
  username: string;
  fullname: string;
  password: string;
}

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  register: (fullname: string, username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in (localStorage fallback)
    const savedUser = localStorage.getItem('hungerlink_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      // In production, this would call the Flask API
      // For now, using localStorage as fallback
      const users: StoredUser[] = JSON.parse(localStorage.getItem('hungerlink_users') || '[]');
      const foundUser = users.find((u: StoredUser) => u.username === username && u.password === password);
      
      if (foundUser) {
        const userData = { username: foundUser.username, fullname: foundUser.fullname };
        setUser(userData);
        localStorage.setItem('hungerlink_user', JSON.stringify(userData));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const register = async (fullname: string, username: string, password: string): Promise<boolean> => {
    try {
      // In production, this would call the Flask API
      // For now, using localStorage as fallback
      const users: StoredUser[] = JSON.parse(localStorage.getItem('hungerlink_users') || '[]');
      
      // Check if username already exists
      if (users.some((u: StoredUser) => u.username === username)) {
        return false;
      }
      
      const newUser: StoredUser = { fullname, username, password };
      users.push(newUser);
      localStorage.setItem('hungerlink_users', JSON.stringify(users));
      
      // Auto-login after registration
      const userData = { username, fullname };
      setUser(userData);
      localStorage.setItem('hungerlink_user', JSON.stringify(userData));
      return true;
    } catch (error) {
      console.error('Registration error:', error);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('hungerlink_user');
  };

  const value = {
    user,
    login,
    register,
    logout,
    isLoading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};