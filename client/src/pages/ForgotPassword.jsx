import React, { useState } from "react";

import {
    Link
} from "react-router-dom";

import {
    Mail,
    ArrowRight,
    LoaderCircle,
    LockKeyhole
} from "lucide-react";

import API from "../services/api";

import "./Login.css";

function ForgotPassword() {

    const [email, setEmail] = useState("");

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");

    const [success, setSuccess] = useState("");

    const [resetToken, setResetToken] = useState("");

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");
        setSuccess("");
        setResetToken("");

        if (!email.trim()) {
            setError("Please enter your email address.");
            return;
        }

        try {

            setLoading(true);

            const response = await API.post(
                "/auth/forgot-password",
                {
                    email: email.trim().toLowerCase()
                }
            );

            const data = response.data;

            setSuccess(
                data.message ||
                "If an account exists with this email, password reset instructions will be provided."
            );

            // Development only
            if (
                import.meta.env.DEV &&
                data.developmentResetToken
            ) {
                setResetToken(
                    data.developmentResetToken
                );
            }

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to process your request. Please try again."
            );

        } finally {

            setLoading(false);
        }
    };

    return (

        <div className="login-page">

            <div className="login-card">

                <div className="login-header">

                    <div className="login-logo">
                        <LockKeyhole size={26} />
                    </div>

                    <h1>Forgot Password?</h1>

                    <p>
                        Enter your registered email address to request a password reset.
                    </p>

                </div>

                <form onSubmit={handleSubmit}>

                    <div className="form-group">

                        <label htmlFor="email">
                            Email Address
                        </label>

                        <div className="input-wrapper">

                            <Mail size={19} />

                            <input
                                id="email"
                                type="email"
                                placeholder="Enter your registered email"
                                value={email}
                                onChange={(e) =>
                                    setEmail(e.target.value)
                                }
                                autoComplete="email"
                                required
                            />

                        </div>

                    </div>

                    {error && (
                        <div className="login-error" role="alert">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="login-success" role="status">
                            {success}
                        </div>
                    )}

                    {resetToken && (
                        <div className="reset-token-box">

                            <h4>Development Reset Token</h4>

                            <textarea
                                value={resetToken}
                                readOnly
                                rows={4}
                            />

                            <Link
                                to={`/reset-password?token=${encodeURIComponent(resetToken)}`}
                                className="login-button reset-link"
                            >
                                Continue to Reset Password
                                <ArrowRight size={18} />
                            </Link>

                        </div>
                    )}

                    {!resetToken && (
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
                                    Processing...
                                </>
                            ) : (
                                <>
                                    Request Reset
                                    <ArrowRight size={19} />
                                </>
                            )}

                        </button>
                    )}

                </form>

                <div className="login-footer">

                    <Link to="/login">
                        ← Back to Login
                    </Link>

                </div>

            </div>

        </div>
    );
}

export default ForgotPassword;