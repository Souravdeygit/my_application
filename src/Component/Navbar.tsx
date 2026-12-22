import { useState,useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "./Navbar.css";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    // Clear authentication data here
    localStorage.removeItem("token");

    navigate("/");
  };
 const [user, setUser] = useState<{ name?: string; email?: string } | null>(null);

  useEffect(() => {
    // Check both localStorage and sessionStorage
    const savedUser = localStorage.getItem("user") || sessionStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);
  return (
    <nav className="navbar">
      <div className="navbar-container">

        {/* Logo */}
        <NavLink to="/dashboard" className="navbar-logo">
          <span className="logo-mark">C</span>
          <span className="logo-text">DevFlow</span>
        </NavLink>

        {/* Desktop Navigation */}
        <div className={`nav-menu ${menuOpen ? "active" : ""}`}>
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `nav-link ${isActive ? "active" : ""}`
            }
            onClick={() => setMenuOpen(false)}
          >
            <span>⌂</span>
            Dashboard
          </NavLink>
          <NavLink
            to="/JewelleryDetails"
            className={({ isActive }) =>
              `nav-link ${isActive ? "active" : ""}`
            }
            onClick={() => setMenuOpen(false)}
          >
            <span>▣</span>
            JewelleryDetails
          </NavLink>

          <NavLink
            to="/JewelleryMaking"
            className={({ isActive }) =>
              `nav-link ${isActive ? "active" : ""}`
            }
            onClick={() => setMenuOpen(false)}
          >
            <span>▣</span>
            JewelleryMaking
          </NavLink>
          
          <NavLink
            to="/JewelleryCosting"
            className={({ isActive }) =>
              `nav-link ${isActive ? "active" : ""}`
            }
            onClick={() => setMenuOpen(false)}
          >
            <span>♙</span>
            JewelleryCosting
          </NavLink>
        <NavLink
            to="/StoneStock"
            className={({ isActive }) =>
              `nav-link ${isActive ? "active" : ""}`
            }
            onClick={() => setMenuOpen(false)}
          >
            <span>▤</span>
            StoneStock
          </NavLink>
          <NavLink
            to="/Employees"
            className={({ isActive }) =>
              `nav-link ${isActive ? "active" : ""}`
            }
            onClick={() => setMenuOpen(false)}
          >
            <span>♙</span>
            Employees
          </NavLink>
        </div>

        {/* Right Side */}
        <div className="navbar-right">

          {/* Search */}
          {/* <div className="nav-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search..."
            />
          </div> */}

          {/* Notification */}
          <button
            className="notification-btn"
            aria-label="Notifications"
          >
            ♧
            <span className="notification-badge">3</span>
          </button>

          {/* User */}
          <div className="user-menu">
            <div className="user-avatar">
              DM
            </div>

            <div className="user-info">
              <strong>{user?.name || "user"}</strong>
              <span>Administrator</span>
            </div>

            <button className="user-arrow">
              ▾
            </button>

            <div className="profile-dropdown">
              <NavLink to="/Profile">
                👤 Profile
              </NavLink>

              <NavLink to="/Settings">
                ⚙ Settings
              </NavLink>

              <hr />

              <button onClick={handleLogout}>
                ⇥ Logout
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          <button
            className="hamburger"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

        </div>
      </div>
    </nav>
  );
};

export default Navbar;