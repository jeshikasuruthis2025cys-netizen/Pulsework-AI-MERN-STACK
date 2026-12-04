import React, {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
    useLocation
} from "react-router-dom";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

import API, {
    setAccessToken,
    clearAccessToken
} from "./services/api";

const AuthContext = createContext(null);

export const useAuth = () => {
    return useContext(AuthContext);
};

/* =====================================
   AUTH PROVIDER
===================================== */

function AuthProvider({ children }) {

    const [user, setUser] = useState(null);
    const [checkingSession, setCheckingSession] = useState(true);

    /* LOGIN */

    const login = (userData, token) => {

        setAccessToken(token);

        setUser(userData);

        localStorage.setItem(
            "pulseworksUser",
            JSON.stringify(userData)
        );
    };

    /* LOGOUT */

    const logout = async () => {

        try {
            await API.post("/auth/logout");
        } catch (error) {
            console.error("Logout request failed:", error);
        }

        clearAccessToken();

        setUser(null);

        localStorage.removeItem("pulseworksUser");
    };

    /* RESTORE LOGIN SESSION */

    useEffect(() => {

        let active = true;

        const restoreSession = async () => {

            try {

                const response = await API.post(
                    "/auth/refresh",
                    {}
                );

                const token = response.data.accessToken;

                if (!token) {
                    throw new Error("Access token missing");
                }

                if (!active) return;

                setAccessToken(token);

                const savedUser = localStorage.getItem(
                    "pulseworksUser"
                );

                if (savedUser) {
                    setUser(JSON.parse(savedUser));
                } else {
                    setUser(null);
                }

            } catch (error) {

                if (!active) return;

                clearAccessToken();

                setUser(null);

                localStorage.removeItem("pulseworksUser");

            } finally {

                if (active) {
                    setCheckingSession(false);
                }
            }
        };

        restoreSession();

        return () => {
            active = false;
        };

    }, []);

    /* HANDLE EXPIRED AUTHENTICATION */

    useEffect(() => {

        const handleAuthExpired = () => {

            clearAccessToken();

            setUser(null);

            localStorage.removeItem("pulseworksUser");
        };

        window.addEventListener(
            "auth:expired",
            handleAuthExpired
        );

        return () => {

            window.removeEventListener(
                "auth:expired",
                handleAuthExpired
            );
        };

    }, []);

    const value = {
        user,
        setUser,
        login,
        logout,
        checkingSession
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

/* =====================================
   SESSION LOADING
===================================== */

function SessionLoading() {

    return (
        <div className="session-loading">

            <div className="session-loader"></div>

            <p>Loading PulseWorks AI...</p>

        </div>
    );
}

/* =====================================
   PROTECTED ROUTE
===================================== */

function ProtectedRoute({ children }) {

    const { user, checkingSession } = useAuth();

    const location = useLocation();

    if (checkingSession) {
        return <SessionLoading />;
    }

    if (!user) {

        return (
            <Navigate
                to="/login"
                state={{ from: location }}
                replace
            />
        );
    }

    return children;
}

/* =====================================
   PUBLIC ROUTE
===================================== */

function PublicRoute({ children }) {

    const { user, checkingSession } = useAuth();

    if (checkingSession) {
        return <SessionLoading />;
    }

    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
}

/* =====================================
   APPLICATION ROUTES
===================================== */

function AppRoutes() {

    return (

        <Routes>

            {/* LANDING PAGE */}

            <Route
                path="/"
                element={<Landing />}
            />

            {/* LOGIN */}

            <Route
                path="/login"
                element={
                    <PublicRoute>
                        <Login />
                    </PublicRoute>
                }
            />

            {/* REGISTER */}

            <Route
                path="/register"
                element={
                    <PublicRoute>
                        <Register />
                    </PublicRoute>
                }
            />

            {/* FORGOT PASSWORD */}

            <Route
                path="/forgot-password"
                element={
                    <PublicRoute>
                        <ForgotPassword />
                    </PublicRoute>
                }
            />

            {/* RESET PASSWORD */}

            <Route
                path="/reset-password"
                element={
                    <PublicRoute>
                        <ResetPassword />
                    </PublicRoute>
                }
            />

            {/* DASHBOARD */}

            <Route
                path="/dashboard"
                element={
                    <ProtectedRoute>
                        <Dashboard />
                    </ProtectedRoute>
                }
            />

            {/* UNKNOWN ROUTE */}

            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />

        </Routes>
    );
}

/* =====================================
   MAIN APP
===================================== */

function App() {

    return (

        <BrowserRouter>

            <AuthProvider>

                <AppRoutes />

            </AuthProvider>

        </BrowserRouter>
    );
}

export default App;