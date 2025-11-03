import { User } from './api';

const SESSION_KEY = 'bioteste_session';
const DEVICE_ID_KEY = 'bioteste_device_id';

// Generate unique device ID
const generateDeviceId = (): string => {
  return `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Get or create device ID
export const getDeviceId = (): string => {
  let deviceId = localStorage.getItem(DEVICE_ID_KEY);
  if (!deviceId) {
    deviceId = generateDeviceId();
    localStorage.setItem(DEVICE_ID_KEY, deviceId);
  }
  return deviceId;
};

// Save session
export const saveSession = (user: User) => {
  const session = {
    user,
    deviceId: getDeviceId(),
    timestamp: Date.now(),
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
};

// Get session
export const getSession = (): { user: User; deviceId: string; timestamp: number } | null => {
  const sessionStr = localStorage.getItem(SESSION_KEY);
  if (!sessionStr) return null;
  
  try {
    const session = JSON.parse(sessionStr);
    const currentDeviceId = getDeviceId();
    
    // Verify device ID matches
    if (session.deviceId !== currentDeviceId) {
      clearSession();
      return null;
    }
    
    return session;
  } catch {
    return null;
  }
};

// Clear session
export const clearSession = () => {
  localStorage.removeItem(SESSION_KEY);
};

// Check if user is admin
export const isAdmin = (user: User | null): boolean => {
  return String(user?.acesso_adm) === 'true';
};

// Check if user is authenticated
export const isAuthenticated = (): boolean => {
  return getSession() !== null;
};
