import React, { useState } from "react";
import { Box, Typography, Button, TextField, Paper } from "@mui/material";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Login.css";

function Login() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {

      const res = await axios.post(
        "http://localhost:5000/api/auth/login",
        { email, password }
      );

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.role);

      alert(res.data.message);

      setEmail("");
      setPassword("");

      navigate("/");

    } catch (error) {

      if (error.response) {
        alert(error.response.data.message);
      } else {
        alert("Something went wrong");
      }

    }
  };

  return (

    <Box className="login-page">

      <Paper elevation={8} className="login-box">

        <Typography className="brand">
          LensLease
        </Typography>

        <Typography variant="h4" className="login-title">
          Welcome Back
        </Typography>

        <Typography className="login-subtitle">
          Login to continue
        </Typography>

        <form onSubmit={handleLogin} className="login-form">

          <TextField
  label="Email"
  variant="outlined"
  size="small"
  fullWidth
  value={email}
  onChange={(e)=>setEmail(e.target.value)}
/>

<TextField
  label="Password"
  type="password"
  variant="outlined"
  size="small"
  fullWidth
  value={password}
  onChange={(e)=>setPassword(e.target.value)}
/>

          <Button
            type="submit"
            variant="contained"
            className="login-btn"
            fullWidth
          >
            Login
          </Button>

          <Typography className="register-text">
            Don't have an account?
          </Typography>

          <Button
            variant="outlined"
            fullWidth
            onClick={() => navigate("/register")}
          >
            Register
          </Button>

        </form>

      </Paper>

    </Box>
  );
}

export default Login;