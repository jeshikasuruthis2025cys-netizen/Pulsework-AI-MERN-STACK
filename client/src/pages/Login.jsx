import React, { useState } from "react";

import {
    Link,
    useNavigate,
    useLocation
} from "react-router-dom";

import {
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
    ArrowRight,
    LoaderCircle,
    Sparkles
} from "lucide-react";

import API from "../services/api";
import { useAuth } from "../App";

import "./Login.css";

function Login() {

    const navigate = useNavigate();
    const location = useLocation();

    const { login } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");

    // =====================================
    // LOGIN SUBMISSION
    // =====================================

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");

        if (!email.trim() || !password) {
            setError("Please enter your email and password.");
            return;
        }

        try {

            setLoading(true);

            const response = await API.post(
                "/auth/login",
                {
                    email: email.trim().toLowerCase(),
                    password
                }
            );

            const data = response.data;

            // Validate backend response
            if (
                !data ||
                !data.success ||
                !data.accessToken ||
                !data.user
            ) {
                throw new Error(
                    data?.message || "Invalid login response."
                );
            }

            // Save authentication
            login(
                data.user,
                data.accessToken
            );

            // Redirect after successful login
            const destination =
                location.state?.from?.pathname || "/dashboard";

            navigate(destination, {
                replace: true
            });

        } catch (err) {

            console.error(
                "LOGIN ERROR:",
                err.response?.data || err.message
            );

            setError(
                err.response?.data?.message ||
                err.message ||
                "Login failed. Please try again."
            );

        } finally {

            setLoading(false);
        }
    };

    // =====================================
    // LOGIN UI
    // =====================================

    return (

        <div className="login-page login-page--login">

            <aside className="login-showcase" aria-label="About PulseWorks AI">

                <Link to="/" className="login-brand">
                    <span className="login-brand-mark">
                        <Sparkles size={21} />
                    </span>
                    <span className="login-brand-copy">
                        <span className="login-brand-name">
                            pulseworks<span>AI</span>
                        </span>
                        <span className="login-brand-caption">
                            WORKSPACE INTELLIGENCE
                        </span>
                    </span>
                </Link>

                <div className="showcase-content">
                    <div className="showcase-kicker">
                        <span />
                        YOUR WORK, IN FLOW
                    </div>
                    <h2>
                        Bring your best work
                        <span> into focus.</span>
                    </h2>
                    <p>
                        Projects, people, and ideas—together in one
                        thoughtful workspace.
                    </p>
                </div>

                <div className="showcase-art" aria-hidden="true">
                    <div className="showcase-orbit showcase-orbit--outer" />
                    <div className="showcase-orbit showcase-orbit--inner" />

                    <div className="workspace-preview">
                        <div className="preview-topbar">
                            <span className="preview-dots">
                                <i />
                                <i />
                                <i />
                            </span>
                            <span className="preview-label">
                                YOUR WORKSPACE
                            </span>
                            <span className="preview-menu">•••</span>
                        </div>

                        <div className="preview-heading">
                            <span className="preview-overline">
                                A CLEARER WAY TO WORK
                            </span>
                            <strong>Your team, in sync.</strong>
                        </div>

                        <div className="preview-columns">
                            <div className="preview-column">
                                <span className="preview-column-icon preview-column-icon--sage">
                                    01
                                </span>
                                <span className="preview-column-line" />
                                <span className="preview-column-line preview-column-line--short" />
                            </div>
                            <div className="preview-column">
                                <span className="preview-column-icon preview-column-icon--gold">
                                    02
                                </span>
                                <span className="preview-column-line" />
                                <span className="preview-column-line preview-column-line--short" />
                            </div>
                            <div className="preview-column">
                                <span className="preview-column-icon preview-column-icon--blue">
                                    03
                                </span>
                                <span className="preview-column-line" />
                                <span className="preview-column-line preview-column-line--short" />
                            </div>
                        </div>

                        <div className="preview-bottom">
                            <span className="preview-avatars">
                                <i>J</i>
                                <i>A</i>
                                <i>M</i>
                            </span>
                            <span>Good work happens together</span>
                        </div>
                    </div>

                    <div className="showcase-note">
                        <span className="showcase-note-check">✓</span>
                        <span>Less noise. More momentum.</span>
                    </div>
                </div>

                <div className="showcase-footer">
                    <span>DESIGNED FOR THE WAY TEAMS THINK</span>
                    <span className="showcase-footer-line" />
                </div>

            </aside>

            <main className="login-main">

                <div className="login-main-caption">
                    <span className="login-main-caption-dot" />
                    PRIVATE, SECURE WORKSPACE
                </div>

            <div className="login-card">

                {/* HEADER */}

                <div className="login-header">

                    <div className="login-logo">
                        <LockKeyhole size={26} />
                    </div>

                    <h1>Welcome Back</h1>

                    <p>
                        Sign in to your PulseWorks AI workspace.
                    </p>

                </div>

                {/* FORM */}

                <form onSubmit={handleSubmit}>

                    {/* EMAIL */}

                    <div className="form-group">

                        <label htmlFor="email">
                            Email Address
                        </label>

                        <div className="input-wrapper">

                            <Mail size={19} />

                            <input
                                id="email"
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) =>
                                    setEmail(e.target.value)
                                }
                                autoComplete="email"
                                required
                            />

                        </div>

                    </div>

                    {/* PASSWORD */}

                    <div className="form-group">

                        <label htmlFor="password">
                            Password
                        </label>

                        <div className="input-wrapper">

                            <LockKeyhole size={19} />

                            <input
                                id="password"
                                type={
                                    showPassword
                                        ? "text"
                                        : "password"
                                }
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) =>
                                    setPassword(e.target.value)
                                }
                                autoComplete="current-password"
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() =>
                                    setShowPassword(!showPassword)
                                }
                                aria-label={
                                    showPassword
                                        ? "Hide password"
                                        : "Show password"
                                }
                            >

                                {showPassword
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />
                                }

                            </button>

                        </div>

                    </div>

                    {/* FORGOT PASSWORD */}

                    <div className="forgot-password">

                        <Link to="/forgot-password">
                            Forgot Password?
                        </Link>

                    </div>

                    {/* ERROR */}

                    {error && (

                        <div
                            className="login-error"
                            role="alert"
                        >
                            {error}
                        </div>

                    )}

                    {/* SUBMIT */}

                    <button
                        type="submit"
                        className="login-button"
                        disabled={loading}
                    >

                        {loading ? (

                            <>
                                <LoaderCircle
                                    size={19}
                                    className="login-spinner"
                                />

                                Signing in...

                            </>

                        ) : (

                            <>
                                Sign In

                                <ArrowRight size={19} />
                            </>

                        )}

                    </button>

                </form>

                {/* FOOTER */}

                <div className="login-footer">

                    <p>
                        Don't have an account?{" "}

                        <Link to="/register">
                            Create Account
                        </Link>
                    </p>

                    <Link
                        to="/"
                        className="back-home"
                    >
                        ← Back to Home
                    </Link>

                </div>

            </div>

            </main>

        </div>
    );
}

export default Login;