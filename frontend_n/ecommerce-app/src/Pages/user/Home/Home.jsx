import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Box,
  Grid,
  Typography,
  Button,
  Card,
  CardMedia,
  CardContent
} from "@mui/material";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import FlashOnIcon from "@mui/icons-material/FlashOn";

function Home() {
  const [hovered, setHovered] = useState(null);

  const getStyle = (index) => ({
    height: 250,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    backgroundColor: "#fff",
    borderRadius: "12px",
    cursor: "pointer",
    transition: "all 0.3s ease",
    transform: hovered === index ? "translateY(-10px)" : "none",
    boxShadow:
      hovered === index
        ? "0px 10px 25px rgba(0,0,0,0.2)"
        : "0px 2px 10px rgba(0,0,0,0.08)",
  });

  const linkStyle = {
    color: "#ddd",
    textDecoration: "none",
    "&:hover": { color: "#fff" }
  };

  return (
    <Box sx={{ bgcolor: "#fff"}}>

      {/* HERO */}
      <Box
        sx={{
          height: "100vh",
          position: "relative",
          overflow: "hidden"
        }}
      >
        {/* Video */}
        <Box
          component="video"
          autoPlay
          loop
          muted
          playsInline
          sx={{
            position: "absolute",
            width: "100%",
            height: "100%",
            objectFit: "cover",
           
          
          }}
        >
          <source src="/videos/backgroundvideo.mp4" type="video/mp4" />
        </Box>

        {/* Overlay */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            bgcolor: "rgba(0,0,0,0.6)"
          }}
        />

        {/* Content */}
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            textAlign: "center",
            color: "#fff",
            px: 2
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: 32, md: 64 },
              fontWeight: "bold"
            }}
          >
            LensLease
          </Typography>

          <Typography sx={{ fontSize: { xs: 16, md: 22 }, mt: 1 }}>
            Rent Professional Cameras Anytime, Anywhere
          </Typography>

          <Button
            component={Link}
            to="/cameras"
            variant="contained"
            sx={{
              mt: 4,
              px: 4,
              py: 1.5,
              fontWeight: "bold",
              bgcolor: "#ff7a00",
              "&:hover": { bgcolor: "#e56700" }
            }}
          >
            Explore Cameras
          </Button>
        </Box>
      </Box>

       {/* FEATURES */}
      <Box sx={{ textAlign: "center", pt: "70px"}}>

         <Typography variant="h4" fontWeight="bold" sx={{ mb: 4 }}>
    Why Choose Us
  </Typography>
  
      <Grid
        container
        spacing={4}
        style={{
          height: "auto",
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "white",
          gap: "50px",
          marginBottom: "70px",
        }}
      >
        {/* CARD 1 */}
        <Grid
          item
          size={{ xs: 11, sm: 4, md: 3.5 }}
          style={getStyle(1)}
          onMouseEnter={() => setHovered(1)}
          onMouseLeave={() => setHovered(null)}
        >
          <Box>
            <CameraAltIcon style={{ fontSize: "40px", color: "#ff7a00" }} />
          </Box>
          <Box>
            <h2 style={{ marginBottom: "0px" }}>Premium Cameras</h2>
            <p>
              Choose from DSLR Mirrorless and Cinema <br /> Cameras.
            </p>
          </Box>
        </Grid>

        {/* CARD 2 */}
        <Grid
          item
          size={{ xs: 11, sm: 4, md: 3.4 }}
          style={getStyle(2)}
          onMouseEnter={() => setHovered(2)}
          onMouseLeave={() => setHovered(null)}
        >
          <Box>
            <AttachMoneyIcon style={{ color: "#ff7a00", fontSize: "40px" }} />
          </Box>
          <Box>
            <h2 style={{ marginBottom: "0px" }}>Affordable Rental</h2>
            <p>
              Rent high-end cameras at budget-friendly
              <br /> prices.
            </p>
          </Box>
        </Grid>

        {/* CARD 3 */}
        <Grid
          item
          size={{ xs: 11, sm: 4, md: 3.5 }}
          style={getStyle(3)}
          onMouseEnter={() => setHovered(3)}
          onMouseLeave={() => setHovered(null)}
        >
          <Box>
            <FlashOnIcon style={{ color: "#ff7a00", fontSize: "40px" }} />
          </Box>
          <Box>
            <h2 style={{ marginBottom: "0px" }}>Easy Booking</h2>
            <p>
              Book your camera in just a few <br /> clicks.
            </p>
          </Box>
        </Grid>
      </Grid>
    </Box>



      {/* CATEGORIES */}
      <Box sx={{ py: 10, textAlign: "center", bgcolor: "#fff" }}>
        <Typography variant="h4" fontWeight="bold">
          Popular Camera Categories
        </Typography>

        <Grid container spacing={4} justifyContent="center" sx={{ mt: 4 }}>
          {[
            { img: "/images/image1.jpg", title: "DSLR Cameras" },
            { img: "/images/image2.jpg", title: "Mirrorless Cameras" },
            { img: "/images/image3.jpg", title: "Video Cameras" },
            { img: "/images/image4.jpg", title: "Camera Lenses" }
          ].map((item, i) => (
            <Grid item xs={12} sm={6} md={3} key={i}>
              <Card
                sx={{
                  borderRadius: 3,
                  overflow: "hidden",
                  cursor: "pointer",
                  transition: "0.3s",
                  "&:hover": {
                    transform: "translateY(-8px)",
                    boxShadow: 6
                  }
                }}
              >
                <CardMedia component="img" height="180" image={item.img} />
                <CardContent>
                  <Typography>{item.title}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* CTA */}
      <Box
        sx={{
          py: 10,
          textAlign: "center",
          background: "linear-gradient(135deg,#ff7a00,#ff9d2f)",
          color: "#fff"
        }}
      >
        <Typography variant="h4" fontWeight="bold">
          Start Your Photography Journey Today
        </Typography>

        <Button
          component={Link}
          to="/register"
          variant="contained"
          sx={{
            mt: 3,
            bgcolor: "#fff",
            color: "#ff7a00",
            fontWeight: "bold"
          }}
        >
          Get Started
        </Button>
      </Box>

      {/* FOOTER */}
      <Box sx={{ bgcolor: "#0b1d3a", color: "#fff", py: 6 }}>
        <Grid container spacing={3} justifyContent="space-evenly">

          <Grid item xs={12} md={4} textAlign="center">
            <Typography variant="h6" fontWeight="bold">
              LensLease
            </Typography>
            <Typography>
              Rent professional cameras easily and capture your best moments.
            </Typography>
          </Grid>

          <Grid item xs={12} md={4} textAlign="center">
            <Typography variant="h6" fontWeight="bold">
              Quick Links
            </Typography>

            <Typography component={Link} to="/" sx={linkStyle} display="block">
              Home
            </Typography>
            <Typography component={Link} to="/cameras" sx={linkStyle} display="block">
              Cameras
            </Typography>
            <Typography component={Link} to="/mybooking" sx={linkStyle} display="block">
              My Bookings
            </Typography>
            <Typography component={Link} to="/login" sx={linkStyle} display="block">
              Login
            </Typography>
          </Grid>

          <Grid item xs={12} md={4} textAlign="center">
            <Typography variant="h6" fontWeight="bold">
              Contact
            </Typography>
            <Typography>Email: support@lenslease.com</Typography>
            <Typography>Phone: +91 9876543210</Typography>
            <Typography>Location: Madurai, India</Typography>
          </Grid>

        </Grid>
      </Box>

      {/* COPYRIGHT */}
      <Box sx={{ bgcolor: "#000812", color: "#fff", py: 2, textAlign: "center" }}>
        <Typography>© 2026 LensLease. All rights reserved.</Typography>
      </Box>

    </Box>
  );
}

export default Home;