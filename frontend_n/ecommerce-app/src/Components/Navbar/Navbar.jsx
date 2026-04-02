import * as React from 'react';
import { styled } from '@mui/material/styles';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import InputBase from '@mui/material/InputBase';
import MenuItem from '@mui/material/MenuItem';
import Menu from '@mui/material/Menu';
import MenuIcon from '@mui/icons-material/Menu';
import SearchIcon from '@mui/icons-material/Search';
import CameraIcon from '@mui/icons-material/Camera';
import { Link, useNavigate, useLocation } from 'react-router-dom';

/* SEARCH STYLES */
const Search = styled('div')(({ theme }) => ({
  position: 'relative',
  borderRadius: "10px",
  backgroundColor: "rgba(255,255,255,0.15)",
  backdropFilter: "blur(8px)",
  border: "1px solid rgba(255,255,255,0.2)",
  '&:hover': {
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  marginRight: theme.spacing(2),
  marginLeft: theme.spacing(3),
}));

const SearchIconWrapper = styled('div')(() => ({
  position: 'absolute',
  top: 0,
  bottom: 0,
  left: 0,
  width: '40px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  pointerEvents: 'none',
}));

const StyledInputBase = styled(InputBase)(() => ({
  color: 'white',
  '& .MuiInputBase-input': {
    padding: '10px 10px 10px 40px',
    width: '20ch',
  },
}));

export default function Navbar() {
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [search, setSearch] = React.useState("");
  const [scrolled, setScrolled] = React.useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const open = Boolean(anchorEl);

  /* ✅ SHOW SEARCH ON REQUIRED PAGES */
  const showSearch =
    location.pathname === "/" ||
    location.pathname === "/cameras" ||
    location.pathname === "/mybooking";



  /* SCROLL EFFECT */
  React.useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 60);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  /* ✅ SMART SEARCH HANDLER */
  const handleSearch = (e) => {
  if (e.key === "Enter") {
    if (location.pathname === "/mybooking") {
      navigate(`/mybooking?search=${search}`);
    } else {
      navigate(`/cameras?search=${search}`);
    }

    setSearch(""); // ✅ clear input
    handleMenuClose();
  }
};

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar
        position="fixed"
        sx={{
          background: scrolled
            ? "rgba(15, 23, 42, 0.85)"
            : "transparent",
          backdropFilter: scrolled ? "blur(10px)" : "none",
          boxShadow: scrolled
            ? "0 4px 20px rgba(0,0,0,0.2)"
            : "none",
          transition: "all 0.3s ease"
        }}
      >
        <Toolbar>

          {/* LOGO */}
          <Typography
            component={Link}
            to="/"
            sx={{
              textDecoration: "none",
              color: "white",
              fontWeight: 700,
              fontSize: "24px",
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}
          >
            <CameraIcon />
            LensLease
          </Typography>

          {/* ✅ SEARCH BAR */}
          {showSearch && (
            <Search sx={{ display: { xs: 'none', sm: 'block' } }}>
              <SearchIconWrapper>
                <SearchIcon />
              </SearchIconWrapper>

              <StyledInputBase
                placeholder={
                  location.pathname === "/mybooking"
                    ? "Search booked cameras..."
                    : "Search cameras..."
                }
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={handleSearch}
              />
            </Search>
          )}

          <Box sx={{ flexGrow: 1 }} />

          {/* DESKTOP MENU */}
          <Box sx={{ display: { xs: 'none', md: 'flex' } }}>
            <MenuItem component={Link} to="/">Home</MenuItem>
            <MenuItem component={Link} to="/cameras">Camera</MenuItem>
            <MenuItem component={Link} to="/mybooking">My Bookings</MenuItem>
            <MenuItem component={Link} to="/login">Login</MenuItem>
            <MenuItem component={Link} to="/admin-login">Admin</MenuItem>
          </Box>

          {/* MOBILE MENU */}
          <Box sx={{ display: { xs: 'flex', md: 'none' } }}>
            <IconButton onClick={handleMenuOpen} color="inherit">
              <MenuIcon />
            </IconButton>
          </Box>

        </Toolbar>
      </AppBar>

      {/* MOBILE DROPDOWN */}
      <Menu anchorEl={anchorEl} open={open} onClose={handleMenuClose}>
        <MenuItem component={Link} to="/" onClick={handleMenuClose}>Home</MenuItem>
        <MenuItem component={Link} to="/cameras" onClick={handleMenuClose}>Camera</MenuItem>
        <MenuItem component={Link} to="/mybooking" onClick={handleMenuClose}>My Bookings</MenuItem>
        <MenuItem component={Link} to="/login" onClick={handleMenuClose}>Login</MenuItem>
        <MenuItem component={Link} to="/admin-login" onClick={handleMenuClose}>Admin</MenuItem>
      </Menu>
    </Box>
  );
}