import React from "react";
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

/* =====================================
   PROTECTED ROUTE
===================================== */

function ProtectedRoute({ children }) {
    const location = useLocation();

    const user = localStorage.getItem("pulseworksUser");
    const token = localStorage.getItem("pulseworks_token");

    if (!user || !token) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location }}
            />
        );
    }

    return children;
}

/* =====================================
   PUBLIC ROUTE
===================================== */

function PublicRoute({ children }) {
    const user = localStorage.getItem("pulseworksUser");
    const token = localStorage.getItem("pulseworks_token");

    if (user && token) {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
}

/* =====================================
   MAIN APP
===================================== */

function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* LANDING PAGE */}
                <Route
                    path="/"
                    element={<Landing />}
                />

                {/* LOGIN PAGE */}
                <Route
                    path="/login"
                    element={
                        <PublicRoute>
                            <Login />
                        </PublicRoute>
                    }
                />

                {/* REGISTER PAGE */}
                <Route
                    path="/register"
                    element={
                        <PublicRoute>
                            <Register />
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

                {/* UNKNOWN ROUTES */}
                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>
        </BrowserRouter>
    );
}

export default App;