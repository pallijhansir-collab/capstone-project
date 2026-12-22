
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Registration failed");
        return;
      }

      setMessage("Account created successfully! Please login.");

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (error) {
      setMessage("Server connection failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand">
          <span className="brand-icon">✚</span>
          <span>MediCare</span>
        </div>

        <div className="auth-hero">
          <h1>
            Your Health.
            <br />
            Your Routine.
            <br />
            <span>Our Reminder.</span>
          </h1>

          <p>
            Stay on track with your medicines.
            Build healthy habits and never miss
            your medication schedule.
          </p>

          <div className="health-feature">
            <span>✓</span>
            Easy Medicine Tracking
          </div>

          <div className="health-feature">
            <span>✓</span>
            Personalized Daily Schedule
          </div>

          <div className="health-feature">
            <span>✓</span>
            Simple & Secure Account
          </div>
        </div>

        <div className="auth-footer">
          Your wellness, organized.
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <div className="login-icon">✚</div>

          <h2>Create Account</h2>

          <p className="login-subtitle">
            Join MediCare and manage your medicines easily.
          </p>

          <form className="auth-form" onSubmit={handleRegister}>
            <label>Full Name</label>

            <input
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <label>Email Address</label>

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>

            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />

              <button
                type="button"
                className="show-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <p className="secure-note">
              Password must contain at least 6 characters.
            </p>

            <button
              type="submit"
              className="login-btn"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account →"}
            </button>
          </form>

          {message && (
            <p className="auth-message">{message}</p>
          )}

          <p className="register-text">
            Already have an account?{" "}
            <Link to="/login">Login</Link>
          </p>

          <div className="secure-note">
            Your health journey starts here.
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
