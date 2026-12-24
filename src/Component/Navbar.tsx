import { useState, useEffect, useRef } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "./Navbar.css";

function getInitials(name?: string, email?: string): string {
  const source = (name || email || "U").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [user, setUser] = useState<{ name?: string; email?: string } | null>(null);

  const userMenuRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const savedUser =
      localStorage.getItem("user") || sessionStorage.getItem("user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        setUser(null);
      }
    }
  }, []);

  // Close profile dropdown when clicking/tapping outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    ["token", "refreshToken", "user"].forEach((key) => {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    });
    setProfileOpen(false);
    setMenuOpen(false);
    navigate("/");
  };

  const initials = getInitials(user?.name, user?.email);

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo */}
        <NavLink
          to="/dashboard"
          className="navbar-logo"
          onClick={() => {
            setMenuOpen(false);
            setProfileOpen(false);
          }}
        >
          <span className="logo-mark">C</span>
          <span className="logo-text">DevFlow</span>
        </NavLink>

        {/* Desktop & Mobile Navigation */}
        <div className={`nav-menu ${menuOpen ? "active" : ""}`}>
          <NavLink
            to="/dashboard"
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            onClick={() => setMenuOpen(false)}
          >
            <span>⌂</span>
            Dashboard
          </NavLink>

          <NavLink
            to="/JewelleryDetails"
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            onClick={() => setMenuOpen(false)}
          >
            <span>▣</span>
            JewelleryDetails
          </NavLink>

          <NavLink
            to="/JewelleryMaking"
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            onClick={() => setMenuOpen(false)}
          >
            <span>▣</span>
            JewelleryMaking
          </NavLink>

          <NavLink
            to="/JewelleryCosting"
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            onClick={() => setMenuOpen(false)}
          >
            <span>♙</span>
            JewelleryCosting
          </NavLink>

          <NavLink
            to="/StoneStock"
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            onClick={() => setMenuOpen(false)}
          >
            <span>▤</span>
            StoneStock
          </NavLink>

          <NavLink
            to="/Employees"
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            onClick={() => setMenuOpen(false)}
          >
            <span>♙</span>
            Employees
          </NavLink>
          <NavLink
            to="/Profile"
            className={({ isActive }) => `nav-link mobile-only ${isActive ? "active" : ""}`}
            onClick={() => setMenuOpen(false)}
          >
            <span>👤</span>
            Profile
          </NavLink>
          <NavLink
            to="/Settings"
            className={({ isActive }) => `nav-link mobile-only ${isActive ? "active" : ""}`}
            onClick={() => setMenuOpen(false)}
          >
            <span>⚙</span>
            Settings
          </NavLink>
          <button
            type="button"
            className="nav-link mobile-only logout-link"
            onClick={() => {
              setMenuOpen(false);
              handleLogout();
            }}
          >
            <span>⇥</span>
            Logout
          </button>
        </div>

        {/* Right Side */}
        <div className="navbar-right">
          {/* Notification */}
          <button className="notification-btn" aria-label="Notifications">
            ♧
            <span className="notification-badge">3</span>
          </button>

          {/* User Menu */}
          <div
            ref={userMenuRef}
            className={`user-menu ${profileOpen ? "open" : ""}`}
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setMenuOpen(false);
            }}
          >
            <div className="user-avatar">{initials}</div>

            <div className="user-info">
              <strong>{user?.name || "User"}</strong>
              <span>Administrator</span>
            </div>

            <button
              type="button"
              className="user-arrow"
              aria-label="Toggle profile menu"
            >
              ▾
            </button>

            <div
              className="profile-dropdown"
              onClick={(e) => e.stopPropagation()}
            >
              <NavLink
                to="/Profile"
                onClick={() => {
                  setProfileOpen(false);
                  setMenuOpen(false);
                }}
              >
                👤 Profile
              </NavLink>

              <NavLink
                to="/Settings"
                onClick={() => {
                  setProfileOpen(false);
                  setMenuOpen(false);
                }}
              >
                ⚙ Settings
              </NavLink>

              <hr />

              <button type="button" onClick={handleLogout}>
                ⇥ Logout
              </button>
            </div>
          </div>

          {/* Mobile Hamburger Menu */}
          <button
            type="button"
            className="hamburger"
            onClick={() => {
              setMenuOpen((prev) => !prev);
              setProfileOpen(false);
            }}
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
