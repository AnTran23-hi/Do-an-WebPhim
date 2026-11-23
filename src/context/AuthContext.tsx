import React, { createContext, useContext, useState } from 'react';
import { UserProfile } from '../types';
import { getStoredUser, saveStoredUser, DEFAULT_USER, ADMIN_USER } from '../services/storage';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  login: (email?: string, name?: string, asAdmin?: boolean) => void;
  logout: () => void;
  updateProfile: (data: Partial<UserProfile>) => void;
  switchRole: (role: 'user' | 'admin') => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => getStoredUser());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const login = (email?: string, name?: string, asAdmin: boolean = false) => {
    const newUser: UserProfile = asAdmin
      ? { ...ADMIN_USER }
      : {
          id: 'user_' + Date.now(),
          name: name || DEFAULT_USER.name,
          email: email || DEFAULT_USER.email,
          avatar: DEFAULT_USER.avatar,
          role: 'user',
          membership: 'VIP 4K Ultra HD',
          createdAt: new Date().toISOString().split('T')[0],
        };

    setUser(newUser);
    saveStoredUser(newUser);
    setIsAuthModalOpen(false);
  };

  const logout = () => {
    setUser(null);
    saveStoredUser(null);
  };

  const updateProfile = (data: Partial<UserProfile>) => {
    if (!user) return;
    const updated = { ...user, ...data };
    setUser(updated);
    saveStoredUser(updated);
  };

  const switchRole = (role: 'user' | 'admin') => {
    const switchedUser = role === 'admin' ? { ...ADMIN_USER } : { ...DEFAULT_USER };
    setUser(switchedUser);
    saveStoredUser(switchedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        isAuthModalOpen,
        openAuthModal: () => setIsAuthModalOpen(true),
        closeAuthModal: () => setIsAuthModalOpen(false),
        login,
        logout,
        updateProfile,
        switchRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
