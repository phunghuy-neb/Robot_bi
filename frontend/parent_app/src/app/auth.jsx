import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import {
  login as apiLogin,
  childLogin as apiChildLogin,
  logout as apiLogout,
  checkExistingSession,
  stopCamera,
  stopMomMic,
} from '../services/api.js';

// user = { username, isAdmin, role: 'owner'|'parent'|'child', permissions: {child_can_*} } | null
const AuthContext = createContext({ user: null, loading: true });

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    checkExistingSession().then((u) => {
      if (!alive) return;
      setUser(u);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const loginParent = useCallback(async (username, password) => {
    await apiLogin(username, password);
    // /auth/login/v2 không trả permissions — lấy hồ sơ đầy đủ qua /api/auth/me
    const u = await checkExistingSession();
    setUser(u);
    return u;
  }, []);

  const loginChild = useCallback(async ({ family, childProfileId, pin }) => {
    await apiChildLogin({ family, childProfileId, pin });
    const u = await checkExistingSession();
    setUser(u);
    return u;
  }, []);

  const signOut = useCallback(async () => {
    // Tắt camera + mic 2 chiều TRƯỚC khi hủy phiên (hành vi protected của bản cũ).
    stopCamera();
    stopMomMic();
    await apiLogout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, loginParent, loginChild, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-bg">
        <div className="animate-pulse font-display text-xl font-bold text-muted">
          Robot Bi đang khởi động…
        </div>
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/dang-nhap" replace state={{ from: location.pathname }} />;
  }
  return children;
}
