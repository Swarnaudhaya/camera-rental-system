import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Box,
  Grid,
  Typography,
  Button,
  Card,
  CardMedia,
  CardContent,
  Container,
} from "@mui/material";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import FlashOnIcon from "@mui/icons-material/FlashOn";
import { useAuth } from "../../../Context/AuthContext";

const FEATURES = [
  {
    icon: <CameraAltIcon sx={{ fontSize: 42, color: "#ff7a00" }} />,
    title: "Premium Cameras",
    desc: "Choose from DSLR, Mirrorless, Cinema Cameras, and Pro Lenses.",
  },
  {
    icon: <AttachMoneyIcon sx={{ fontSize: 42, color: "#ff7a00" }} />,
    title: "Affordable Rental",
    desc: "Flexible hourly and daily rates built for creators of any budget.",
  },
  {
    icon: <FlashOnIcon sx={{ fontSize: 42, color: "#ff7a00" }} />,
    title: "Instant Availability",
    desc: "Check live slot availability and book your gear in seconds.",
  },
];

const CATEGORIES = [
  { img: "/images/image1.jpg", title: "DSLR Cameras" },
  { img: "/images/image2.jpg", title: "Mirrorless Cameras" },
  { img: "/images/image3.jpg", title: "Video Cameras" },
  { img: "/images/image4.jpg", title: "Camera Lenses" },
];

function Home() {
  const [hovered, setHovered] = useState(null);
  const { isAuthenticated, isAdmin } = useAuth();

  const linkStyle = {
    color: "#cbd5e1",
    textDecoration: "none",
    mb: 0.6,
    "&:hover": { color: "#ff9d2f" },
  };

  return (
    <Box sx={{ bgcolor: "#fff" }}>
      {/* HERO */}
      <Box
        sx={{
          height: "100vh",
          minHeight: 540,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Box
          component="video"
          autoPlay
          loop
          muted
          playsInline
          sx={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        >
          <source src="/videos/backgroundvideo.mp4" type="video/mp4" />
        </Box>

        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(2,28,52,0.72) 0%, rgba(0,0,0,0.62) 100%)",
          }}
        />

        <Box
          sx={{
            position: "relative",
            zIndex: 1,
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            color: "#fff",
            px: 2,
          }}
        >
          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: 36, sm: 50, md: 66 },
              fontWeight: 800,
              letterSpacing: "-0.5px",
            }}
          >
            LensLease
          </Typography>

          <Typography
            sx={{
              fontSize: { xs: 16, md: 22 },
              mt: 1.5,
              maxWidth: 620,
              color: "#e2e8f0",
            }}
          >
            Rent Professional Cameras, Lenses & Cinema Gear Anytime, Anywhere
          </Typography>

          <Box sx={{ mt: 4, display: "flex", gap: 2, flexWrap: "wrap", justifyContent: "center" }}>
            <Button
              component={Link}
              to="/cameras"
              variant="contained"
              size="large"
              sx={{
                px: 4,
                py: 1.5,
                fontWeight: "bold",
                borderRadius: "10px",
                bgcolor: "#ff7a00",
                "&:hover": { bgcolor: "#e56700" },
              }}
            >
              Explore Cameras
            </Button>

            {isAuthenticated && !isAdmin && (
              <Button
                component={Link}
                to="/mybooking"
                variant="outlined"
                size="large"
                sx={{
                  px: 3.5,
                  py: 1.5,
                  fontWeight: "bold",
                  borderRadius: "10px",
                  color: "#fff",
                  borderColor: "rgba(255,255,255,0.6)",
                  "&:hover": {
                    borderColor: "#fff",
                    bgcolor: "rgba(255,255,255,0.1)",
                  },
                }}
              >
                My Bookings
              </Button>
            )}

            {isAdmin && (
              <Button
                component={Link}
                to="/admin-dashboard"
                variant="outlined"
                size="large"
                sx={{
                  px: 3.5,
                  py: 1.5,
                  fontWeight: "bold",
                  borderRadius: "10px",
                  color: "#fff",
                  borderColor: "rgba(255,255,255,0.6)",
                  "&:hover": {
                    borderColor: "#fff",
                    bgcolor: "rgba(255,255,255,0.1)",
                  },
                }}
              >
                Admin Panel
              </Button>
            )}
          </Box>
        </Box>
      </Box>

      {/* FEATURES */}
      <Container maxWidth="lg" sx={{ py: 9, textAlign: "center" }}>
        <Typography variant="h4" fontWeight="bold" sx={{ mb: 5, color: "#0f172a" }}>
          Why Choose Us
        </Typography>

        <Grid container spacing={4} justifyContent="center">
          {FEATURES.map((feat, idx) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={feat.title}>
              <Box
                onMouseEnter={() => setHovered(idx)}
                onMouseLeave={() => setHovered(null)}
                sx={{
                  height: "100%",
                  minHeight: 220,
                  p: 4,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  bgcolor: "#fff",
                  borderRadius: "14px",
                  border: "1px solid #e2e8f0",
                  transition: "all 0.25s ease",
                  transform: hovered === idx ? "translateY(-8px)" : "none",
                  boxShadow:
                    hovered === idx
                      ? "0px 14px 30px rgba(15, 23, 42, 0.14)"
                      : "0px 4px 14px rgba(15, 23, 42, 0.06)",
                }}
              >
                <Box sx={{ mb: 2 }}>{feat.icon}</Box>
                <Typography variant="h6" fontWeight={700} sx={{ mb: 1, color: "#0f172a" }}>
                  {feat.title}
                </Typography>
                <Typography variant="body2" sx={{ color: "#475569", lineHeight: 1.6 }}>
                  {feat.desc}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* CATEGORIES */}
      <Box sx={{ py: 9, bgcolor: "#f8fafc" }}>
        <Container maxWidth="lg" sx={{ textAlign: "center" }}>
          <Typography variant="h4" fontWeight="bold" sx={{ color: "#0f172a" }}>
            Popular Camera Categories
          </Typography>
          <Typography variant="body1" sx={{ color: "#64748b", mt: 1, mb: 5 }}>
            Click a category to browse available gear
          </Typography>

          <Grid container spacing={3} justifyContent="center">
            {CATEGORIES.map((item) => (
              <Grid size={{ xs: 12, sm: 6, md: 3 }} key={item.title}>
                <Card
                  component={Link}
                  to={`/cameras?category=${encodeURIComponent(item.title)}`}
                  sx={{
                    display: "block",
                    textDecoration: "none",
                    borderRadius: 3,
                    overflow: "hidden",
                    transition: "0.3s",
                    "&:hover": {
                      transform: "translateY(-8px)",
                      boxShadow: 6,
                    },
                  }}
                >
                  <CardMedia
                    component="img"
                    height="190"
                    image={item.img}
                    alt={item.title}
                  />
                  <CardContent>
                    <Typography fontWeight={600} color="#0f172a">
                      {item.title}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* CTA */}
      <Box
        sx={{
          py: 9,
          px: 2,
          textAlign: "center",
          background: "linear-gradient(135deg,#ff7a00,#ff9d2f)",
          color: "#fff",
        }}
      >
        <Typography variant="h4" fontWeight="bold">
          Start Your Photography Journey Today
        </Typography>

        <Button
          component={Link}
          to={isAuthenticated ? "/cameras" : "/register"}
          variant="contained"
          size="large"
          sx={{
            mt: 3,
            px: 4,
            bgcolor: "#fff",
            color: "#ff7a00",
            fontWeight: "bold",
            borderRadius: "10px",
            "&:hover": { bgcolor: "#fff7ed" },
          }}
        >
          {isAuthenticated ? "Browse Catalog" : "Get Started"}
        </Button>
      </Box>

      {/* FOOTER */}
      <Box sx={{ bgcolor: "#0b1d3a", color: "#fff", py: 6, px: 2 }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} justifyContent="space-between">
            <Grid size={{ xs: 12, md: 4 }} sx={{ textAlign: { xs: "center", md: "left" } }}>
              <Typography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>
                LensLease
              </Typography>
              <Typography variant="body2" sx={{ color: "#cbd5e1", lineHeight: 1.7 }}>
                Rent professional cameras easily and capture your best moments.
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }} sx={{ textAlign: "center" }}>
              <Typography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>
                Quick Links
              </Typography>
              <Typography component={Link} to="/" sx={linkStyle} display="block">
                Home
              </Typography>
              <Typography component={Link} to="/cameras" sx={linkStyle} display="block">
                Cameras
              </Typography>
              {isAdmin ? (
                <Typography component={Link} to="/admin-dashboard" sx={linkStyle} display="block">
                  Admin Panel
                </Typography>
              ) : (
                <Typography component={Link} to="/mybooking" sx={linkStyle} display="block">
                  My Bookings
                </Typography>
              )}
              <Typography component={Link} to="/login" sx={linkStyle} display="block">
                Login
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }} sx={{ textAlign: { xs: "center", md: "right" } }}>
              <Typography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>
                Contact
              </Typography>
              <Typography variant="body2" sx={{ color: "#cbd5e1" }}>
                Email: support@lenslease.com
              </Typography>
              <Typography variant="body2" sx={{ color: "#cbd5e1" }}>
                Phone: +91 9876543210
              </Typography>
              <Typography variant="body2" sx={{ color: "#cbd5e1" }}>
                Location: Kanyakumari, India
              </Typography>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* COPYRIGHT */}
      <Box sx={{ bgcolor: "#000812", color: "#94a3b8", py: 2, textAlign: "center" }}>
        <Typography variant="body2">© 2026 LensLease. All rights reserved.</Typography>
      </Box>
    </Box>
  );
}

export default Home;
