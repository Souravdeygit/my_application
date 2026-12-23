import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./LoginPage.css";

export interface LoginRequest {
  email: string;
  password: string;
  twoFactorCode: string;
  twoFactorRecoveryCode: string;
}

export interface LoginResponse {
  accessToken?: string;
  token?: string;
  refreshToken?: string;
  expiresIn?: number;
  message?: string;
  id?: number;
  name?: string;
  email?: string;
}

function LoginPage() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  // Added states for API feedback
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);

const BASE_URL = (
  import.meta.env.VITE_API_URL ||"https://jwlapi.doasp.net"//"http://localhost/JwlApi" //"http://localhost:5293"
).replace(/\/+$/, "");

async function postJson<TRequest, TResponse>(
  path: string,
  payload: TRequest
): Promise<TResponse> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${BASE_URL}${normalizedPath}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch (networkError: unknown) {
    // Browsers throw TypeError on CORS block, network drop, or blocked localhost/HTTPS redirect
    const hint =
      networkError instanceof TypeError
        ? `Network/CORS error calling ${url}. If Swagger works at ${BASE_URL}, allow this frontend origin in ASP.NET Core CORS.`
        : "Unexpected network error.";
    throw new Error(hint);
  }

  const text = await response.text();
  let parsed: unknown = null;

  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      if (!response.ok) {
        throw new Error(text);
      }
    }
  }

  if (!response.ok) {
    const serverMessage =
      typeof parsed === "object" &&
      parsed !== null &&
      "message" in parsed &&
      typeof (parsed as { message?: unknown }).message === "string"
        ? (parsed as { message: string }).message
        : `Request failed with status ${response.status}`;
    throw new Error(serverMessage);
  }

  return (parsed ?? {}) as TResponse;
}

const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
  e.preventDefault();
  setError("");
  setIsLoading(true);

  const payload: LoginRequest = {
    email: email.trim(),
    password,
    twoFactorCode: "string",
    twoFactorRecoveryCode: "string",
  };

  try {
    const data = await postJson<LoginRequest, LoginResponse>(
      "/api/Values/login",
      payload
    );

    const jwtToken = data.token ?? data.accessToken;
    if (!jwtToken) {
      throw new Error("Token missing in login response.");
    }

    const storage: Storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem("token", jwtToken);

    if (data.refreshToken) {
      storage.setItem("refreshToken", data.refreshToken);
    }
// Store user details from LoginResponse
const user = {
  id: data.id ?? null,
  name: data.name ?? "",
  email: data.email ?? email.trim(),
};
storage.setItem("user", JSON.stringify(user));
    navigate("/Dashboard");
  } catch (err: unknown) {
    setError(err instanceof Error ? err.message : "Login failed.");
  } finally {
    setIsLoading(false);
  }
};

  return (
    <div className="login-page">
      <div className="login-card">
        {/* =====================================================
            LEFT SIDE
        ====================================================== */}

        <section className="login-left">
          <div className="login-left-content">
            {/* Logo */}
            <div className="login-brand">
              <div className="login-brand-icon">C</div>
              <span>DevFlow</span>
            </div>

            {/* Main Message */}
            <div className="login-welcome">
              <div className="welcome-badge">✦ PREMIUM WORKSPACE</div>

              <h1>
                Build smarter.
                <br />
                <span>Work better.</span>
              </h1>

              <p>
                Manage your jewellery business,
                <br />
                employees, inventory and reports
                <br />
                from one beautiful workspace.
              </p>
            </div>

            {/* Feature Cards */}
            <div className="login-features">
              <div className="feature-item">
                <div className="feature-icon">💎</div>
                <div>
                  <strong>Jewellery Management</strong>
                  <span>Manage your jewellery inventory</span>
                </div>
              </div>

              <div className="feature-item">
                <div className="feature-icon">👥</div>
                <div>
                  <strong>Employee Management</strong>
                  <span>Track employees and attendance</span>
                </div>
              </div>

              <div className="feature-item">
                <div className="feature-icon">📊</div>
                <div>
                  <strong>Business Reports</strong>
                  <span>Get insights from your business</span>
                </div>
              </div>
            </div>
          </div>

          {/* Decorative shapes */}
          <div className="left-circle circle-one"></div>
          <div className="left-circle circle-two"></div>
          <div className="left-grid"></div>
        </section>

        {/* =====================================================
            RIGHT SIDE
        ====================================================== */}

        <section className="login-right">
          <div className="login-form-container">
            {/* Mobile Logo */}
            <div className="mobile-brand">
              <div className="mobile-brand-icon">C</div>
              <span>DevFlow</span>
            </div>

            {/* Header */}
            <div className="login-header">
              <div className="login-header-icon">👋</div>
              <h2>Welcome back</h2>
              <p>Sign in to your account to continue</p>
            </div>

            {/* Error Alert */}
            {error && (
              <div
                style={{
                  backgroundColor: "#fee2e2",
                  color: "#b91c1c",
                  padding: "10px 14px",
                  borderRadius: "8px",
                  fontSize: "14px",
                  marginBottom: "16px",
                  border: "1px solid #f87171",
                }}
              >
                {error}
              </div>
            )}

            {/* Form */}
            <form className="login-form" onSubmit={handleSubmit}>
              {/* EMAIL */}
              <div className="login-field">
                <label htmlFor="email">Email address</label>

                <div className="login-input-box">
                  <span className="field-icon">✉</span>

                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div className="login-field">
                <div className="password-heading">
                  <label htmlFor="password">Password</label>

                  <button
                    type="button"
                    className="forgot-button"
                    onClick={() => console.log("Forgot password clicked")}
                  >
                    Forgot password?
                  </button>
                </div>

                <div className="login-input-box">
                  <span className="field-icon">🔒</span>

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="show-password"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? "🙈" : "👁"}
                  </button>
                </div>
              </div>

              {/* REMEMBER ME */}
              <div className="login-options">
                <label className="remember-option">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span className="custom-checkbox"></span>
                  <span className="remember-text">Remember me</span>
                </label>
              </div>

              {/* LOGIN BUTTON */}
              <button
                type="submit"
                className="login-submit"
                disabled={isLoading}
                style={{ opacity: isLoading ? 0.7 : 1 }}
              >
                <span>{isLoading ? "Signing in..." : "Sign in"}</span>
                {!isLoading && <span className="login-arrow">→</span>}
              </button>

              {/* DIVIDER */}
              <div className="login-divider">
                <span></span>
                <p>Or continue with</p>
                <span></span>
              </div>

              {/* SOCIAL LOGIN */}
              <div className="social-login">
                <button type="button" className="social-login-button">
                  <span className="google-logo">G</span>
                  <span>Google</span>
                </button>

                <button type="button" className="social-login-button">
                  <span className="github-logo">●</span>
                  <span>GitHub</span>
                </button>
              </div>

              {/* SIGN UP */}
              <div className="create-account">
                <span>Don't have an account?</span>
                <button
                  type="button"
                  onClick={() => console.log("Sign up clicked")}
                >
                  Create account
                </button>
              </div>
            </form>

            {/* Footer */}
            <div className="login-footer">
              <span>🔒</span>
              Your information is protected and secure.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default LoginPage;
