
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Signup() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    // Check password
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      // Send signup request to backend
      const response = await fetch(
        "http://localhost:3000/api/auth/signup",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            password: form.password
          })
        }
      );

      const data = await response.json();

      // Check response
      if (!response.ok) {
        setError(data.message);
        return;
      }

      setMessage("Account created successfully!");

      // Go to login page
      setTimeout(() => {
        navigate("/login");
      }, 1500);

    } catch (error) {
      setError("Unable to connect to server");
    }
  };

  return (
    <div className="auth-page">
      <div className="system-banner">
        SystemBanner: PulseWorks AI | development
      </div>

      <div className="auth-card signup-card">
        <h1>Create workspace</h1>

        <p className="auth-subtitle">
          Create your PulseWorks account
        </p>

        <form onSubmit={handleSubmit} className="auth-form">

          <label>
            Full name
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Your name"
              required
            />
          </label>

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
              placeholder="Create a password"
              minLength="8"
              required
            />
          </label>

          <label>
            Confirm password
            <input
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter password"
              minLength="8"
              required
            />
          </label>

          {error && (
            <p className="auth-error">{error}</p>
          )}

          {message && (
            <p>{message}</p>
          )}

          <button className="auth-submit" type="submit">
            Create account
          </button>

        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}

export default Signup;
