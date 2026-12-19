import { useEffect } from "react";

import {
  Routes,
  Route,
  useMatch,
} from "react-router-dom";

import {
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import Navbar from "./components/Navbar";
import LoadingScreen from "./components/LoadingScreen";

import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import Workspaces from "./pages/Workspaces";
import WorkspaceDetails from "./pages/WorkspaceDetails";
import AcceptInvitation from "./pages/AcceptInvitation";
import PublicSnippet from "./pages/PublicSnippet";

import ProtectedRoute from "./routes/ProtectedRoute";
import GuestRoute from "./routes/GuestRoute";

import useAuthStore from "./store/authStore";

function App() {
  const isPublicRoute = Boolean(
    useMatch("/share/:token")
  );

  const initializeAuth = useAuthStore(
    (state) => state.initializeAuth
  );

  const isInitializing = useAuthStore(
    (state) => state.isInitializing
  );

  const initializationFailed = useAuthStore(
    (state) => state.initializationFailed
  );

  const clearSession = useAuthStore(
    (state) => state.clearSession
  );

  useEffect(() => {
    if (!isPublicRoute) {
      void initializeAuth();
    }
  }, [initializeAuth, isPublicRoute]);

  // Public snippet pages do not require authentication.
  if (isPublicRoute) {
    return (
      <Routes>
        <Route
          path="/share/:token"
          element={<PublicSnippet />}
        />
      </Routes>
    );
  }

  if (isInitializing) {
    return (
      <LoadingScreen message="Restoring your session..." />
    );
  }

  if (initializationFailed) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <div className="max-w-md w-full bg-slate-800 border border-slate-700 rounded-xl p-8 text-center">
          <AlertCircle
            size={44}
            className="mx-auto text-amber-400 mb-5"
          />

          <h1 className="text-2xl font-bold">
            Unable to restore session
          </h1>

          <p className="text-slate-400 mt-3 mb-6">
            Check your internet connection or backend
            server and try again.
          </p>

          <button
            onClick={() => initializeAuth()}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-semibold"
          >
            <RefreshCw size={18} />

            Retry
          </button>

          <button
            onClick={clearSession}
            className="w-full mt-3 text-slate-400 hover:text-white text-sm"
          >
            Continue as guest
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <Routes>
          {/* Public routes */}

          <Route
            path="/"
            element={<Home />}
          />

          <Route
            path="/invite/:token"
            element={<AcceptInvitation />}
          />

          {/* Guest routes */}

          <Route element={<GuestRoute />}>
            <Route
              path="/login"
              element={<Login />}
            />

            <Route
              path="/register"
              element={<Register />}
            />
          </Route>

          {/* Protected routes */}

          <Route element={<ProtectedRoute />}>
            <Route
              path="/dashboard"
              element={<Dashboard />}
            />

            <Route
              path="/profile"
              element={<Profile />}
            />

            <Route
              path="/workspaces"
              element={<Workspaces />}
            />

            <Route
              path="/workspaces/:id"
              element={<WorkspaceDetails />}
            />
          </Route>

          {/* Fallback route */}

          <Route
            path="*"
            element={<NotFound />}
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;