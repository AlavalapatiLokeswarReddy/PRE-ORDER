import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthResponse, User } from '../types';
import { authApi } from '../services/api';

interface ToastMessage {
  message: string;
  severity: 'success' | 'error' | 'info' | 'warning';
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  studentUser: User | null;
  studentToken: string | null;
  isStudentAuthenticated: boolean;
  staffUser: User | null;
  staffToken: string | null;
  isStaffAuthenticated: boolean;
  login: (username: string, password: string, expectedRole?: 'student' | 'staff') => Promise<User>;
  register: (username: string, password: string) => Promise<User>;
  logout: () => void;
  logoutStudent: () => void;
  logoutStaff: () => void;
  isAuthenticated: boolean;
  isRestaurant: boolean;
  isAdmin: boolean;
  toast: ToastMessage | null;
  clearToast: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function parseUser(auth: AuthResponse): User {
  return {
    id: auth.userId,          // real UUID from backend
    username: auth.username,
    email: auth.email || '',
    roles: auth.roles || [],
    customerCode: auth.customerCode,
  };
}

const isStaffUser = (u: User | null): boolean => {
  return (
    u?.roles?.some((r) =>
      ['ROLE_RESTAURANT', 'RESTAURANT', 'ROLE_CHEF', 'CHEF', 'ROLE_STAFF', 'STAFF', 'ROLE_ADMIN', 'ADMIN'].includes(r)
    ) ?? false
  );
};

type SessionRole = 'student' | 'staff';

const readAndNormalizeSessionRole = (): SessionRole | null => {
  const savedRole = localStorage.getItem('eatgo_active_role');
  let role: SessionRole | null = savedRole === 'student' || savedRole === 'staff' ? savedRole : null;

  if (!role) {
    try {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        const user = JSON.parse(savedUser) as User;
        if (Array.isArray(user.roles)) role = isStaffUser(user) ? 'staff' : 'student';
      }
    } catch {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    }
  }

  if (!role) {
    const hasStudentSession = Boolean(localStorage.getItem('student_token') && localStorage.getItem('student_user'));
    const hasStaffSession = Boolean(localStorage.getItem('staff_token') && localStorage.getItem('staff_user'));
    if (hasStudentSession !== hasStaffSession) {
      role = hasStudentSession ? 'student' : 'staff';
    } else if (hasStudentSession && hasStaffSession) {
      const path = window.location.pathname;
      role = path.startsWith('/kitchen') || path.startsWith('/staff') || path.startsWith('/admin')
        ? 'staff'
        : 'student';
    }
  }

  if (role === 'student') {
    const legacyUser = localStorage.getItem('user');
    if (!localStorage.getItem('student_user') && legacyUser) {
      try {
        const user = JSON.parse(legacyUser) as User;
        if (Array.isArray(user.roles) && !isStaffUser(user)) localStorage.setItem('student_user', legacyUser);
      } catch {
        // Invalid legacy state is discarded below when its token is cleared.
      }
    }
    if (!localStorage.getItem('student_token') && localStorage.getItem('token')) {
      localStorage.setItem('student_token', localStorage.getItem('token')!);
    }
    localStorage.removeItem('staff_token');
    localStorage.removeItem('staff_user');
  } else if (role === 'staff') {
    const legacyUser = localStorage.getItem('user');
    if (!localStorage.getItem('staff_user') && legacyUser) {
      try {
        const user = JSON.parse(legacyUser) as User;
        if (Array.isArray(user.roles) && isStaffUser(user)) localStorage.setItem('staff_user', legacyUser);
      } catch {
        // Invalid legacy state is discarded below.
      }
    }
    if (!localStorage.getItem('staff_token') && localStorage.getItem('token')) {
      localStorage.setItem('staff_token', localStorage.getItem('token')!);
    }
    localStorage.removeItem('student_token');
    localStorage.removeItem('student_user');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  if (role) localStorage.setItem('eatgo_active_role', role);
  return role;
};

const isStaffPath = (path: string): boolean => {
  return (
    path.startsWith('/kitchen') ||
    path.startsWith('/staff') ||
    path.startsWith('/admin') ||
    path === '/restaurant' ||
    path.startsWith('/restaurant/')
  );
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Older app versions could leave both roles in storage. Use the last active
  // identity and discard the stale opposite role once when the app loads.
  const [persistedRole] = useState<SessionRole | null>(readAndNormalizeSessionRole);
  // Current route tracking for dynamic session switching
  const [currentPath, setCurrentPath] = useState<string>(
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handleLocationChange);

    // Patch pushState and replaceState so route transitions inside SPA update currentPath immediately
    const originalPushState = window.history.pushState;
    const originalReplaceState = window.history.replaceState;

    window.history.pushState = function (...args) {
      originalPushState.apply(this, args);
      handleLocationChange();
    };

    window.history.replaceState = function (...args) {
      originalReplaceState.apply(this, args);
      handleLocationChange();
    };

    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.history.pushState = originalPushState;
      window.history.replaceState = originalReplaceState;
    };
  }, []);

  // 1. Student Session
  const [studentToken, setStudentToken] = useState<string | null>(() => {
    return persistedRole === 'staff' ? null : localStorage.getItem('student_token');
  });

  const [studentUser, setStudentUser] = useState<User | null>(() => {
    if (persistedRole === 'staff') return null;
    const saved = localStorage.getItem('student_user');
    if (!saved) return null;
    try {
      const u = JSON.parse(saved);
      return !isStaffUser(u) ? u : null;
    } catch {
      return null;
    }
  });

  // 2. Staff Session
  const [staffToken, setStaffToken] = useState<string | null>(() => {
    return persistedRole === 'student' ? null : localStorage.getItem('staff_token');
  });

  const [staffUser, setStaffUser] = useState<User | null>(() => {
    if (persistedRole === 'student') return null;
    const saved = localStorage.getItem('staff_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return null;
      }
    }
    // Check legacy user if staff
    const legacyUser = localStorage.getItem('user');
    if (legacyUser) {
      try {
        const u = JSON.parse(legacyUser);
        return isStaffUser(u) ? u : null;
      } catch {
        return null;
      }
    }
    return null;
  });

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const clearToast = () => setToast(null);

  const login = async (username: string, password: string, expectedRole?: 'student' | 'staff'): Promise<User> => {
    const data = await authApi.login(username, password);
    const u = parseUser(data);
    const jwt = data.accessToken || data.token || '';
    const staffAccount = isStaffUser(u);

    if (expectedRole === 'student' && staffAccount) {
      throw new Error('This is a Restaurant / Kitchen Staff account. Please select "Restaurant / Kitchen Staff" to sign in.');
    }
    if (expectedRole === 'staff' && !staffAccount) {
      throw new Error('Access restricted: This account does not have Restaurant / Kitchen Staff permissions.');
    }

    if (staffAccount) {
      // Keep one active role per browser session so student and kitchen
      // navigation cannot leak into each other.
      setStudentToken(null);
      setStudentUser(null);
      localStorage.removeItem('student_token');
      localStorage.removeItem('student_user');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.setItem('eatgo_active_role', 'staff');
      setStaffToken(jwt);
      setStaffUser(u);
      localStorage.setItem('staff_token', jwt);
      localStorage.setItem('staff_user', JSON.stringify(u));
    } else {
      setStaffToken(null);
      setStaffUser(null);
      localStorage.removeItem('staff_token');
      localStorage.removeItem('staff_user');
      localStorage.setItem('eatgo_active_role', 'student');
      setStudentToken(jwt);
      setStudentUser(u);
      localStorage.setItem('student_token', jwt);
      localStorage.setItem('student_user', JSON.stringify(u));
      // Keep legacy token for student as primary default
      localStorage.setItem('token', jwt);
      localStorage.setItem('user', JSON.stringify(u));
    }

    setToast({ message: `Welcome back, ${data.username}! 🎉`, severity: 'success' });
    return u;
  };

  const register = async (username: string, password: string): Promise<User> => {
    const data = await authApi.register(username, password);
    const u = parseUser(data);
    const jwt = data.accessToken || data.token || '';
    if (!jwt) {
      throw new Error('Account was created, but the server did not return a sign-in token. Please sign in with your username.');
    }
    if (isStaffUser(u)) {
      throw new Error('A new student account was expected, but the server returned a staff account.');
    }
    setStaffToken(null);
    setStaffUser(null);
    localStorage.removeItem('staff_token');
    localStorage.removeItem('staff_user');
    localStorage.setItem('eatgo_active_role', 'student');
    setStudentToken(jwt);
    setStudentUser(u);
    localStorage.setItem('student_token', jwt);
    localStorage.setItem('student_user', JSON.stringify(u));
    localStorage.setItem('token', jwt);
    localStorage.setItem('user', JSON.stringify(u));
    setToast({ message: `Account created! Welcome, ${username}! 🍽️`, severity: 'success' });
    return u;
  };

  const logoutStudent = () => {
    setStudentToken(null);
    setStudentUser(null);
    localStorage.removeItem('student_token');
    localStorage.removeItem('student_user');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('eatgo_active_role');
    setToast({ message: 'Customer account signed out.', severity: 'info' });
  };

  const logoutStaff = () => {
    setStaffToken(null);
    setStaffUser(null);
    localStorage.removeItem('staff_token');
    localStorage.removeItem('staff_user');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('eatgo_active_role');
    setToast({ message: 'Staff portal signed out.', severity: 'info' });
  };

  const logout = () => {
    if (isStaffPath(currentPath)) {
      logoutStaff();
    } else {
      logoutStudent();
    }
  };

  // Dynamic context-aware resolution of active user & token
  const onStaffPage = isStaffPath(currentPath);
  const activeUser = onStaffPage ? staffUser : studentUser;
  const activeToken = onStaffPage ? staffToken : studentToken;

  const isStudentAuthenticated = !!studentToken && !!studentUser;
  const isStaffAuthenticated = !!staffToken && isStaffUser(staffUser);

  const isRestaurant = isStaffUser(activeUser);
  const isAdmin = activeUser?.roles?.some((r) => r === 'ROLE_ADMIN' || r === 'ADMIN') ?? false;

  return (
    <AuthContext.Provider
      value={{
        user: activeUser,
        token: activeToken,
        studentUser,
        studentToken,
        isStudentAuthenticated,
        staffUser,
        staffToken,
        isStaffAuthenticated,
        login,
        register,
        logout,
        logoutStudent,
        logoutStaff,
        isAuthenticated: !!activeToken,
        isRestaurant,
        isAdmin,
        toast,
        clearToast,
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

