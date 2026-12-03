
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:3000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(form)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Invalid email or password");
        return;
      }

      // Save JWT token
      localStorage.setItem("pulseworksToken", data.token);

      // Save logged-in user details
      localStorage.setItem(
        "pulseworksCurrentUser",
        JSON.stringify(data.user)
      );

      localStorage.setItem("pulseworksLoggedIn", "true");

      // Navigate to tasks page
      navigate("/tasks");

    } catch (error) {
      console.log("Login error:", error);

      setError(
        "Could not connect to the backend. Check that the server is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      <div className="system-banner">
        SystemBanner: PulseWorks AI | development
      </div>

      <div className="auth-card">

        <h1>PulseWorks AI</h1>

        <p className="auth-subtitle">
          Sign in to your workspace
        </p>

        <form onSubmit={handleSubmit} className="auth-form">

          <label>
            Email

            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="name@college.edu"
              required
            />
          </label>

          <label>
            Password

            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />
          </label>

          {error && (
            <p className="auth-error">
              {error}
            </p>
          )}

          <button
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Log in"}
          </button>

        </form>

        <p className="auth-switch">
          New here? <Link to="/signup">Create a workspace</Link>
        </p>

      </div>

    </div>
  );
}

export default Login;
