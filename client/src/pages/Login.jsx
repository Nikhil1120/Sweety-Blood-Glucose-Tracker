import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { errorMessage, loginUser, saveSession } from "../services/api";
import "../styles/auth.css";

function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setApiError("");
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Enter a valid email";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setApiError("");

    if (!validateForm()) return;

    try {
      setLoading(true);

      const { data } = await loginUser({
        email: formData.email.trim(),
        password: formData.password,
      });
      saveSession(data);

      // Navigate only after successful backend authentication
      navigate("/dashboard", { replace: true });

    } catch (error) {
      setApiError(errorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-left">
        <div className="brand">
          <Heart size={30} fill="currentColor" />
          <span>Sweety</span>
        </div>

        <div className="auth-content">
          <h1>Your health, <br /> our priority.</h1>
          <p>
            Keep track of your blood glucose levels
            and stay informed about your health.
          </p>
        </div>

        <div className="auth-footer">
          Your personal glucose tracking companion.
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-wrapper">
          <h2>Welcome Back!</h2>
          <p className="auth-subtitle">
            Sign in to continue to your dashboard.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <label htmlFor="email">Email Address</label>

            <div className="input-wrapper">
              <Mail size={18} />
              <input
                type="email"
                id="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            {errors.email && (
              <small className="error">{errors.email}</small>
            )}

            <label htmlFor="password">Password</label>

            <div className="input-wrapper">
              <Lock size={18} />
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
              />

              <button
                type="button"
                aria-label="Show or hide password"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {errors.password && (
              <small className="error">{errors.password}</small>
            )}

            {apiError && (
              <small className="error">{apiError}</small>
            )}

            <button
              type="submit"
              className="auth-button"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account?
            {" "}
            <Link to="/register">Create Account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
