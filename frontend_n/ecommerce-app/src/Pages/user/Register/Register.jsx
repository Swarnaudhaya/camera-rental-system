import React, { useState } from "react";
import { Box, Typography, Button, TextField, Paper } from "@mui/material";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Register.css";

export default function Register() {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    try {

      const res = await axios.post(
        "http://localhost:5000/api/auth/register",
        {
          name,
          email,
          password
        }
      );

      alert(res.data.message);

      setName("");
      setEmail("");
      setPassword("");

      navigate("/login");

    } catch (error) {

      if (error.response) {
        alert(error.response.data.message);
      } else {
        alert("Something went wrong");
      }

    }
  };

  return (

    <Box className="register-page">

      <Paper elevation={8} className="register-box">

        <Typography className="brand">
          LensLease
        </Typography>

        <Typography variant="h4" className="register-title">
          Create Account
        </Typography>

        <Typography className="register-subtitle">
          Register to continue
        </Typography>

        <form onSubmit={handleRegister} className="register-form">

          <TextField
            label="Username"
            size="small"
            fullWidth
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <TextField
            label="Email"
            type="email"
            size="small"
            fullWidth
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <TextField
            label="Password"
            type="password"
            size="small"
            fullWidth
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Button
            type="submit"
            variant="contained"
            className="register-btn"
            fullWidth
          >
            Register
          </Button>

          <Typography className="login-text">
            Already have an account?
          </Typography>

          <Button
            variant="outlined"
            fullWidth
            onClick={() => navigate("/login")}
          >
            Login
          </Button>

        </form>

      </Paper>

    </Box>
  );
}