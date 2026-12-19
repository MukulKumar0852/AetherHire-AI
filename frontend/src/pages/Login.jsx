
import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import API_BASE_URL from "../config/api";

function Login() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const loginUser = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      alert("Please fill all fields");
      return;
    }

    try {

      const response = await axios.post(
        `${API_BASE_URL}/login`,
        {
          email,
          password,
        }
      );

      localStorage.setItem(
        "token",
        response.data.access_token
      );

      const userData = response.data.user || {
        email: email
      };

      localStorage.setItem(
        "user",
        JSON.stringify(userData)
      );

      alert("Login Successful");

      navigate("/dashboard", { replace: true });

    } catch (error) {

      console.log(error);

      alert(
        error.response?.data?.detail ||
        "Login Failed"
      );
    }
  };

  return (
    <div className="auth-container">

      <form onSubmit={loginUser} className="auth-card">

        <h1
          className="auth-title"
          style={{ color: "hsl(180, 22%, 93%)" }}
        >
          Welcome Back
        </h1>

        <p style={{
          textAlign: "center",
          color: "hsl(180, 22%, 93%)",
          marginTop: "-10px",
          marginBottom: "25px",
        }}>
          Login to AetherHire AI
        </p>

        <div style={{
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}>
          <label style={{
            color: "hsl(180, 22%, 93%)",
            fontWeight: "bold",
          }}>
            Email
          </label>

          <input
            type="email"
            placeholder="Enter Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            className="auth-input"
          />
        </div>

        <div style={{
          display: "flex",
          flexDirection: "column",
          gap: "8px",
          marginTop: "18px",
        }}>
          <label style={{
            color: "hsl(180, 22%, 93%)",
            fontWeight: "bold",
          }}>
            Password
          </label>

          <input
            type="password"
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            className="auth-input"
          />
        </div>

        <button type="submit" className="auth-button">
          Login
        </button>

        <p className="auth-footer">
          Don't have an account?

          <Link to="/register" className="auth-link">
            {" "}Register
          </Link>
        </p>

      </form>

    </div>
  );
}

export default Login;
