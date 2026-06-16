import React, { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from './store/useStore';
import { supabase } from './lib/supabase';

const Login = lazy(() => import('./pages/Login').then((m) => ({ default: m.Login })));
const Register = lazy(() => import('./pages/Register').then((m) => ({ default: m.Register })));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword').then((m) => ({ default: m.ForgotPassword })));
const Feed = lazy(() => import('./pages/Feed').then((m) => ({ default: m.Feed })));
const Explore = lazy(() => import('./pages/Explore').then((m) => ({ default: m.Explore })));
const Publish = lazy(() => import('./pages/MediaPublish').then((m) => ({ default: m.MediaPublish })));
const Profile = lazy(() => import('./pages/Profile').then((m) => ({ default: m.Profile })));
const Messages = lazy(() => import('./pages/Messages').then((m) => ({ default: m.Messages })));
const Chat = lazy(() => import('./pages/Chat').then((m) => ({ default: m.Chat })));
const Notifications = lazy(() => import('./pages/Notifications').then((m) => ({ default: m.Notifications })));
const Settings = lazy(() => import('./pages/Settings').then((m) => ({ default: m.Settings })));

const LoadingScreen: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#ECE5DD] dark:bg-gray-950">
    <div className="text-center">
      <div className="w-16 h-16 bg-gradient-to-br from-[#075E54] to-[#25D366] rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl animate-pulse">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="white">
          <path d="M12 1C5.925 1 1 5.925 1 12s4.925 11 11 11 11-4.925 11-11S18.075 1 12 1zm-1 15H9V8h2v8zm4 0h-2V8h2v8z" />
        </svg>
      </div>
      <div className="flex gap-1 justify-center">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-2 h-2 bg-[#25D366] rounded-full animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  </div>
);

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

function App() {
  const { theme, setAuth } = useStore();

  useEffect(() => {
    // Apply saved theme
    document.documentElement.classList.toggle('dark', theme === 'dark');
    
    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      // Only apply if user hasn't set a preference
      const saved = localStorage.getItem('vozzap-store');
      if (!saved) {
        document.documentElement.classList.toggle('dark', e.matches);
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme]);

  // Initialize authentication from Supabase session and listen for changes
  useEffect(() => {
    let sub: any;
    const init = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const session = (data as any)?.session;
        if (session?.user) {
          // fetch profile from DB to populate store user shape
          const userId = session.user.id;
          const { data: profile, error: profileError } = await supabase.from('profiles').select('*').eq('id', userId).single();
          if (profileError) {
            console.warn('Profile fetch error', profileError);
          }
          if (profile) {
            setAuth(true, profile as any);
          } else {
            setAuth(true, { id: userId, email: session.user.email, username: '', display_name: '', created_at: new Date().toISOString() } as any);
          }
        } else {
          setAuth(false, null);
        }

        // subscribe to auth changes
        const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
          if (session?.user) {
            const userId = session.user.id;
            const { data: profile, error: profileError } = await supabase.from('profiles').select('*').eq('id', userId).single();
            if (profileError) {
              console.warn('Profile fetch error', profileError);
            }
            if (profile) setAuth(true, profile as any);
            else setAuth(true, { id: userId, email: session.user.email, username: '', display_name: '', created_at: new Date().toISOString() } as any);
          } else {
            setAuth(false, null);
          }
        });
        sub = listener;
      } catch (err) {
        console.error('Auth init error', err);
      }
    };
    init();
    return () => {
      if (sub?.subscription) sub.subscription.unsubscribe();
    };
  }, [setAuth]);

  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Main routes - require authentication */}
          <Route path="/" element={<ProtectedRoute><Feed /></ProtectedRoute>} />
          <Route path="/explore" element={<ProtectedRoute><Explore /></ProtectedRoute>} />
          <Route path="/profile/:username" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

          {/* Protected routes */}
          <Route
            path="/publish"
            element={
              <ProtectedRoute>
                <Publish />
              </ProtectedRoute>
            }
          />
          <Route
            path="/messages"
            element={
              <ProtectedRoute>
                <Messages />
              </ProtectedRoute>
            }
          />
          <Route
            path="/messages/:id"
            element={
              <ProtectedRoute>
                <Chat />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <Notifications />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            }
          />

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
