import React, { useState } from "react";
import { Box, TextField, Button, Typography, Paper, Alert } from "@mui/material";
import { useNavigate, Link } from "react-router-dom";
import api from "../../../api/axios";
import { useAuth } from "../../../Context/AuthContext";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  const handleClick = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/auth/login", { email, password });
      const { role, token, user } = res.data;

      if (role !== "admin") {
        setError("Access denied. This account does not have admin privileges.");
        setLoading(false);
        return;
      }

      login({ token, role, user });
      navigate("/admin-dashboard", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Login Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0b2545, #1b3a70)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        px: 2,
      }}
    >
      <Paper
        elevation={6}
        sx={{
          width: "100%",
          maxWidth: 380,
          p: 4,
          borderRadius: 3,
          textAlign: "center",
        }}
      >
        <Typography
          component={Link}
          to="/"
          sx={{
            display: "inline-block",
            textDecoration: "none",
            fontWeight: 700,
            color: "#1976d2",
            mb: 1,
          }}
        >
          LensLease
        </Typography>

        <Typography variant="h5" mb={2} fontWeight="bold">
          Admin Login
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2, textAlign: "left" }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleClick}>
          <TextField
            fullWidth
            size="small"
            type="email"
            label="Email"
            margin="normal"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <TextField
            fullWidth
            size="small"
            type="password"
            label="Password"
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Button
            fullWidth
            variant="contained"
            sx={{ mt: 2 }}
            type="submit"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}

export default AdminLogin;
