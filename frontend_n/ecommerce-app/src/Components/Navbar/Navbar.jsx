import * as React from "react";
import { styled } from "@mui/material/styles";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import InputBase from "@mui/material/InputBase";
import MenuItem from "@mui/material/MenuItem";
import Menu from "@mui/material/Menu";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import MenuIcon from "@mui/icons-material/Menu";
import SearchIcon from "@mui/icons-material/Search";
import CameraIcon from "@mui/icons-material/Camera";
import LogoutIcon from "@mui/icons-material/Logout";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../Context/AuthContext";
import "./Navbar.css";

const Search = styled("div")(({ theme }) => ({
  position: "relative",
  borderRadius: "10px",
  backgroundColor: "rgba(255,255,255,0.14)",
  backdropFilter: "blur(8px)",
  border: "1px solid rgba(255,255,255,0.22)",
  "&:hover": {
    backgroundColor: "rgba(255,255,255,0.22)",
  },
  marginLeft: theme.spacing(2),
  marginRight: theme.spacing(1),
  flexShrink: 1,
}));

const SearchIconWrapper = styled("div")(() => ({
  position: "absolute",
  top: 0,
  bottom: 0,
  left: 0,
  width: "36px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  pointerEvents: "none",
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  color: "white",
  fontSize: "14px",
  "& .MuiInputBase-input": {
    padding: "8px 10px 8px 36px",
    width: "13ch",
    transition: theme.transitions.create("width"),
    [theme.breakpoints.up("sm")]: {
      width: "20ch",
      "&:focus": {
        width: "26ch",
      },
    },
  },
}));

export default function Navbar() {
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [search, setSearch] = React.useState("");
  const [scrolled, setScrolled] = React.useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isAdmin, user, logout } = useAuth();

  const open = Boolean(anchorEl);
  const isHome = location.pathname === "/";
  const solidNavbar = !isHome || scrolled;

  const showSearch =
    location.pathname === "/" ||
    location.pathname === "/cameras" ||
    location.pathname === "/mybooking";

  React.useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleSearch = (e) => {
    if (e.key === "Enter") {
      const q = encodeURIComponent(search.trim());
      if (location.pathname === "/mybooking") {
        navigate(q ? `/mybooking?search=${q}` : "/mybooking");
      } else {
        navigate(q ? `/cameras?search=${q}` : "/cameras");
      }
      setSearch("");
      handleMenuClose();
    }
  };

  const handleLogout = () => {
    logout();
    handleMenuClose();
    navigate("/");
  };

  const navLinkSx = (path) => ({
    color: location.pathname === path ? "#ff9d2f" : "#ffffff",
    fontWeight: location.pathname === path ? 700 : 500,
    fontSize: "15px",
    borderRadius: "8px",
    "&:hover": {
      backgroundColor: "rgba(255,255,255,0.1)",
      color: "#ff9d2f",
    },
  });

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar
        position="fixed"
        sx={{
          background: solidNavbar ? "rgba(15, 23, 42, 0.92)" : "transparent",
          backdropFilter: solidNavbar ? "blur(12px)" : "none",
          boxShadow: solidNavbar ? "0 4px 20px rgba(0,0,0,0.25)" : "none",
          transition: "all 0.3s ease",
        }}
      >
        <Toolbar sx={{ minHeight: { xs: 64, md: 70 } }}>
          {/* LOGO */}
          <Typography
            component={Link}
            to="/"
            sx={{
              textDecoration: "none",
              color: "white",
              fontWeight: 700,
              fontSize: { xs: "20px", sm: "24px" },
              display: "flex",
              alignItems: "center",
              gap: "8px",
              flexShrink: 0,
            }}
          >
            <CameraIcon sx={{ color: "#ff7a00" }} />
            LensLease
          </Typography>

          {/* SEARCH BAR (mobile + desktop) */}
          {showSearch && (
            <Search>
              <SearchIconWrapper>
                <SearchIcon fontSize="small" />
              </SearchIconWrapper>
              <StyledInputBase
                placeholder={
                  location.pathname === "/mybooking"
                    ? "Search bookings..."
                    : "Search cameras..."
                }
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={handleSearch}
                inputProps={{ "aria-label": "search" }}
              />
            </Search>
          )}

          <Box sx={{ flexGrow: 1 }} />

          {/* DESKTOP MENU */}
          <Box sx={{ display: { xs: "none", md: "flex" }, alignItems: "center", gap: 0.5 }}>
            <MenuItem component={Link} to="/" sx={navLinkSx("/")}>
              Home
            </MenuItem>
            <MenuItem component={Link} to="/cameras" sx={navLinkSx("/cameras")}>
              Cameras
            </MenuItem>

            {isAuthenticated && !isAdmin && (
              <MenuItem component={Link} to="/mybooking" sx={navLinkSx("/mybooking")}>
                My Bookings
              </MenuItem>
            )}

            {isAdmin && (
              <MenuItem
                component={Link}
                to="/admin-dashboard"
                sx={navLinkSx("/admin-dashboard")}
              >
                Admin Panel
              </MenuItem>
            )}

            {!isAuthenticated ? (
              <>
                <MenuItem component={Link} to="/login" sx={navLinkSx("/login")}>
                  Login
                </MenuItem>
                <Button
                  component={Link}
                  to="/register"
                  variant="contained"
                  size="small"
                  sx={{
                    ml: 1,
                    bgcolor: "#ff7a00",
                    fontWeight: 600,
                    textTransform: "none",
                    borderRadius: "8px",
                    "&:hover": { bgcolor: "#e56700" },
                  }}
                >
                  Sign Up
                </Button>
              </>
            ) : (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, ml: 1.5 }}>
                {user?.name && (
                  <Typography
                    variant="body2"
                    sx={{
                      color: "#cbd5e1",
                      fontWeight: 500,
                      px: 1.2,
                      py: 0.5,
                      borderRadius: "8px",
                      bgcolor: "rgba(255,255,255,0.08)",
                    }}
                  >
                    Hi, {user.name.split(" ")[0]}
                  </Typography>
                )}
                <Button
                  onClick={handleLogout}
                  variant="outlined"
                  size="small"
                  startIcon={<LogoutIcon fontSize="small" />}
                  sx={{
                    color: "#fff",
                    borderColor: "rgba(255,255,255,0.35)",
                    textTransform: "none",
                    borderRadius: "8px",
                    "&:hover": {
                      borderColor: "#ef4444",
                      bgcolor: "rgba(239,68,68,0.15)",
                    },
                  }}
                >
                  Logout
                </Button>
              </Box>
            )}
          </Box>

          {/* MOBILE MENU BUTTON */}
          <Box sx={{ display: { xs: "flex", md: "none" } }}>
            <IconButton
              onClick={handleMenuOpen}
              color="inherit"
              aria-label="open navigation menu"
            >
              <MenuIcon />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      {/* MOBILE DROPDOWN */}
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleMenuClose}
        PaperProps={{ sx: { minWidth: 200, borderRadius: 2 } }}
      >
        <MenuItem component={Link} to="/" onClick={handleMenuClose}>
          Home
        </MenuItem>
        <MenuItem component={Link} to="/cameras" onClick={handleMenuClose}>
          Cameras
        </MenuItem>
        {isAuthenticated && !isAdmin && (
          <MenuItem component={Link} to="/mybooking" onClick={handleMenuClose}>
            My Bookings
          </MenuItem>
        )}
        {isAdmin && (
          <MenuItem component={Link} to="/admin-dashboard" onClick={handleMenuClose}>
            Admin Panel
          </MenuItem>
        )}
        <Divider />
        {!isAuthenticated ? (
          [
            <MenuItem key="login" component={Link} to="/login" onClick={handleMenuClose}>
              Login
            </MenuItem>,
            <MenuItem key="register" component={Link} to="/register" onClick={handleMenuClose}>
              Sign Up
            </MenuItem>,
          ]
        ) : (
          <MenuItem onClick={handleLogout} sx={{ color: "#dc2626", fontWeight: 600 }}>
            Logout {user?.name ? `(${user.name.split(" ")[0]})` : ""}
          </MenuItem>
        )}
      </Menu>
    </Box>
  );
}
