
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Login failed. Check your details.");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/dashboard");
    } catch (error) {
      console.error("Login Error:", error);
      setMessage("Server connection failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      <div className="auth-left">
        <div className="auth-brand">
          <span>💊</span> MediCare
        </div>

        <div className="auth-hero">
          <h1>Your Health.<br />Your Priority.</h1>

          <p>
            Manage your medicines, track your schedule,
            and take control of your health every day.
          </p>

          <div className="health-feature">
            <span>✓</span> Smart Medicine Management
          </div>

          <div className="health-feature">
            <span>✓</span> Daily Medication Tracking
          </div>

          <div className="health-feature">
            <span>✓</span> Simple & Secure Dashboard
          </div>
        </div>

        <div className="auth-footer">
          Your trusted medicine companion 💚
        </div>
      </div>

      <div className="auth-right">

        <div className="auth-card">

          <div className="login-icon">👋</div>

          <h2>Welcome Back!</h2>

          <p className="login-subtitle">
            Login to manage your medicines
          </p>

          <form onSubmit={handleLogin} className="auth-form">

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
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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

            <button type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Login to Dashboard →"}
            </button>

          </form>

          {message && (
            <div className="auth-message">
              ⚠️ {message}
            </div>
          )}

          <p className="register-text">
            Don't have an account?
            <Link to="/register"> Create Account</Link>
          </p>

          <div className="secure-note">
            🔒 Your health journey starts here
          </div>

        </div>

      </div>

    </div>
  );
}

export default Login;
