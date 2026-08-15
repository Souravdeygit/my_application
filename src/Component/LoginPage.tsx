import { useState } from "react";
import { useNavigate } from "react-router-dom";
//import Dashboard from "./Dashboard";

function LoginPage() {
   const [showPassword, setShowPassword] = useState(false);

 
   const navigate = useNavigate();

  const handleSubmit = (e: { preventDefault: () => void; }) => {
    e.preventDefault();
    console.log("Form submitted");
    // After successful login
    navigate("/Dashboard");
  };
  
   return (
    <div className="login-page">
      <div className="login-container">

        {/* Left Section */}
        <div className="login-brand">
          <div className="brand-logo">
            <div className="logo-icon">C</div>
            <span>DevFlow</span>
          </div>

          <div className="welcome-content">
            <h1>Welcome back 👋</h1>

            <p>
              Sign in to continue building
              <br />
              amazing things.
            </p>
          </div>

          {/* Dashboard Illustration */}
          <div className="dashboard-card">
            <div className="dashboard-sidebar">
              <div className="sidebar-item">⌂</div>
              <div className="sidebar-item active">⌂</div>
              <div className="sidebar-item">✓</div>
              <div className="sidebar-item">✓</div>
              <div className="sidebar-item">✓</div>
            </div>

            <div className="dashboard-content">
              <div className="dashboard-header">
                <span></span>
                <span></span>
              </div>

              <div className="chart">
                <div className="chart-line"></div>
                <div className="chart-dot"></div>
              </div>

              <div className="dashboard-bottom">
                <div className="mini-card">
                  <div className="check">✓</div>
                  <div>
                    <span></span>
                    <span></span>
                  </div>
                </div>

                <div className="donut"></div>
              </div>
            </div>
          </div>

          <div className="dots"></div>
        </div>

        {/* Right Section */}
        <div className="login-form-section">
          <div className="form-wrapper">

            <div className="form-header">
              <h2>Sign in to your account</h2>
              <p>Enter your credentials to access your account</p>
            </div>

            <form onSubmit={handleSubmit}>

              {/* Email */}
              <div className="form-group">
                <label htmlFor="email">Email address</label>

                <div className="input-wrapper">
                  <span className="input-icon">✉</span>

                  <input
                    id="email"
                    type="email"
                    placeholder="your.email@example.com"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="form-group">
                <div className="password-label">
                  <label htmlFor="password">Password</label>

                  <a href="#forgot">
                    Forgot password?
                  </a>
                </div>

                <div className="input-wrapper">
                  <span className="input-icon">🔒</span>

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? "◉" : "◌"}
                  </button>
                </div>
              </div>

              {/* Remember */}
              <div className="remember-row">
                <label className="remember">
                  <input type="checkbox" />
                  <span>Remember me</span>
                </label>
              </div>

              {/* Login Button */}
              <button type="submit" className="login-button">
                Sign in
              </button>

              {/* Divider */}
              <div className="divider">
                <span></span>
                <p>or continue with</p>
                <span></span>
              </div>

              {/* Social Login */}
              <div className="social-buttons">
                <button type="button" className="social-button">
                  <span className="google-icon">G</span>
                  Google
                </button>

                <button type="button" className="social-button">
                  <span className="github-icon">●</span>
                  GitHub
                </button>
              </div>

              {/* Register */}
              <div className="signup">
                <span>Don't have an account?</span>
                <a href="#signup">Sign up</a>
              </div>

            </form>
          </div>
        </div>
  {/* <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </BrowserRouter> */}
      </div>
    </div>
  );
}

export default LoginPage


