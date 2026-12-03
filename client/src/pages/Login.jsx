
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Login.css";

function Login() {
    const navigate = useNavigate();

    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const response = await axios.post(
                "http://localhost:5000/api/auth/login",
                {
                    email,
                    password
                }
            );

            // Save authentication details
            localStorage.setItem(
                "staffsyncToken",
                response.data.token
            );

            localStorage.setItem(
                "staffsyncUser",
                JSON.stringify(response.data.user)
            );

            // Redirect after successful login
            navigate("/dashboard");

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to connect to server. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">

            {/* Left Section */}
            <div className="login-left">

                <nav className="login-nav">
                    <Link to="/" className="login-brand">
                        <span className="brand-icon">S</span>
                        StaffSync
                    </Link>
                </nav>

                <div className="login-content">

                    <div className="login-heading">
                        <span className="welcome-label">WELCOME BACK</span>

                        <h1>Sign in to your account</h1>

                        <p>
                            Manage your workplace, connect with your team
                            and stay productive with StaffSync.
                        </p>
                    </div>

                    <form onSubmit={handleLogin}>

                        {/* Email */}
                        <div className="form-group">
                            <label htmlFor="email">Email Address</label>

                            <input
                                id="email"
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        {/* Password */}
                        <div className="form-group">

                            <div className="password-label">
                                <label htmlFor="password">Password</label>

                                <a href="#forgot-password">
                                    Forgot password?
                                </a>
                            </div>

                            <div className="password-input">
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />

                                <button
                                    type="button"
                                    className="toggle-password"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>
                        </div>

                        {/* Remember Me */}
                        <label className="remember-me">
                            <input type="checkbox" />
                            <span>Remember me</span>
                        </label>

                        {/* Error Message */}
                        {error && (
                            <p style={{ color: "red", marginBottom: "12px" }}>
                                {error}
                            </p>
                        )}

                        {/* Login Button */}
                        <button
                            type="submit"
                            className="login-button"
                            disabled={loading}
                        >
                            {loading ? "Signing in..." : "Sign In"}
                            {!loading && <span>→</span>}
                        </button>

                    </form>

                    <p className="login-footer">
                        Secure access to your workplace account.
                    </p>

                </div>

                <div className="login-bottom">
                    © 2026 StaffSync. All rights reserved.
                </div>

            </div>

            {/* Right Section */}
            <div className="login-right">

                <div className="login-decoration decoration-one"></div>
                <div className="login-decoration decoration-two"></div>

                <div className="login-illustration">

                    <div className="illustration-icon">✦</div>

                    <h2>
                        Great teams start with great management.
                    </h2>

                    <p>
                        One platform to bring your people, processes
                        and productivity together.
                    </p>

                    <div className="illustration-card">

                        <div className="avatar-stack">
                            <span>A</span>
                            <span>R</span>
                            <span>S</span>
                            <span>+</span>
                        </div>

                        <div>
                            <strong>Better together</strong>
                            <small>
                                Connected. Organized. Productive.
                            </small>
                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Login;
