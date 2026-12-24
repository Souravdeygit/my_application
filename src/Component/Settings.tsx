import { useEffect, useState } from "react";
import "./Settings.css";
import { apiRequest } from "./apiClient";

type ThemeMode = "light" | "dark" | "system";

interface UserPermission {
  id: number;
  name: string;
  email: string;
  role: string;
  status: "Active" | "Inactive";
  avatar: string;
  permissions: string[];
  phone?: string;
  address?: string;
}

interface ApiUser {
  id: number;
  name: string;
  email: string;
  role: string;
  status?: string | null;
  avatar?: string | null;
  permissions?: string[] | null;
  phone?: string | null;
  address?: string | null;
}

interface ApiUserListResponse {
  success: boolean;
  count: number;
  data: ApiUser[];
  message?: string;
}

interface ApiUserSingleResponse {
  success: boolean;
  message?: string;
  data?: ApiUser;
}

const availablePages = [
  "Dashboard",
  "Jewellery Details",
  "Jewellery Making",
  "Employees",
  "Stone Stock",
  "Reports",
  "Users",
];

const defaultUsers: UserPermission[] = [
  {
    id: 1,
    name: "",
    email: "_@devflow.com",
    role: "Administrator",
    status: "Active",
    avatar: "",
    permissions: [...availablePages],
  },
  {
    id: 2,
    name: "Sourav Dey",
    email: "sourav@devflow.com",
    role: "Manager",
    status: "Active",
    avatar: "SD",
    permissions: [
      "Dashboard",
      "Jewellery Details",
      "Jewellery Making",
      "Employees",
      "Stone Stock",
      "Reports",
    ],
  }
  
];

function Settings() {

  const [activeTab, setActiveTab] = useState("general");

  const [companyName, setCompanyName] = useState(
    "DevFlow Jewellery"
  );

  const [companyEmail, setCompanyEmail] = useState(
    "admin@devflow.com"
  );

  const [companyPhone, setCompanyPhone] = useState(
    "+91 98765 43210"
  );

  const [companyAddress, setCompanyAddress] = useState(
    "Kolkata, West Bengal, India"
  );

  const [theme, setTheme] = useState<ThemeMode>("light");

  const [primaryColor, setPrimaryColor] = useState("#6d3df5");

  const [compactMode, setCompactMode] = useState(false);

  const [notifications, setNotifications] = useState(true);

  const [emailNotifications, setEmailNotifications] =
    useState(true);

  const [dashboardAnimation, setDashboardAnimation] =
    useState(true);

  const [companyLogo, setCompanyLogo] = useState<string | null>(
    null
  );

  const [users, setUsers] =
    useState<UserPermission[]>(defaultUsers);

  const [selectedUser, setSelectedUser] =
    useState<UserPermission | null>(null);

  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPhone, setNewUserPhone] = useState("");
  const [newUserAddress, setNewUserAddress] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("Default@123");
  const [showNewUserPassword, setShowNewUserPassword] = useState(false);
  const [newUserRole, setNewUserRole] = useState("Staff");

  useEffect(() => {
    document.body.style.overflow = showAddUserModal ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [showAddUserModal]);

  const [savedMessage, setSavedMessage] = useState("");

  const handleAddUser = async (e?: React.FormEvent) => {
    e?.preventDefault();

    if (!newUserName.trim() || !newUserEmail.trim()) {
      alert("Name and Email are required.");
      return;
    }

    const payload = {
      name: newUserName.trim(),
      email: newUserEmail.trim(),
      phone: newUserPhone.trim(),
      address: newUserAddress.trim(),
      password: newUserPassword,
      role: newUserRole,
      status: "Active",
      avatar: newUserName.trim().charAt(0).toUpperCase(),
      permissions: [],
    };

    try {
      const result = await apiRequest<ApiUserSingleResponse>("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const created: UserPermission = {
        id: result.data?.id ?? Date.now(),
        name: result.data?.name ?? payload.name,
        email: result.data?.email ?? payload.email,
        role: result.data?.role ?? payload.role,
        status: (result.data?.status as "Active" | "Inactive") ?? "Active",
        avatar: result.data?.avatar ?? payload.avatar,
        permissions: result.data?.permissions ?? [],
        phone: result.data?.phone ?? payload.phone,
        address: result.data?.address ?? payload.address,
      };

      setUsers((previous) => [...previous, created]);
      setShowAddUserModal(false);
      setNewUserName("");
      setNewUserEmail("");
      setNewUserPhone("");
      setNewUserAddress("");
      setNewUserPassword("Default@123");
      setNewUserRole("Staff");
      setShowNewUserPassword(false);

      setSavedMessage("New user added successfully.");
      setTimeout(() => setSavedMessage(""), 2500);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to add user.");
    }
  };

  /* ---------------------------------------
     LOAD SAVED SETTINGS
  --------------------------------------- */

  useEffect(() => {
    const savedSettings = localStorage.getItem(
      "devflowSettings"
    );

    if (!savedSettings) return;

    try {
      const data = JSON.parse(savedSettings);

      if (data.companyName) {
        setCompanyName(data.companyName);
      }

      if (data.companyEmail) {
        setCompanyEmail(data.companyEmail);
      }

      if (data.companyPhone) {
        setCompanyPhone(data.companyPhone);
      }

      if (data.companyAddress) {
        setCompanyAddress(data.companyAddress);
      }

      if (data.theme) {
        setTheme(data.theme);
      }

      if (data.primaryColor) {
        setPrimaryColor(data.primaryColor);
      }

      if (typeof data.compactMode === "boolean") {
        setCompactMode(data.compactMode);
      }

      if (typeof data.notifications === "boolean") {
        setNotifications(data.notifications);
      }

      if (typeof data.emailNotifications === "boolean") {
        setEmailNotifications(data.emailNotifications);
      }

      if (typeof data.dashboardAnimation === "boolean") {
        setDashboardAnimation(data.dashboardAnimation);
      }

      if (data.companyLogo) {
        setCompanyLogo(data.companyLogo);
      }

      if (data.users) {
        setUsers(data.users);
      }
    } catch (error) {
      console.error("Unable to load settings", error);
    }
  }, []);

  /* ---------------------------------------
     LOAD USERS FROM API
  --------------------------------------- */
  useEffect(() => {
    let cancelled = false;
    apiRequest<ApiUserListResponse>("/api/users")
      .then((result) => {
        if (cancelled) return;
        if (Array.isArray(result.data)) {
          const mapped: UserPermission[] = result.data.map((u) => ({
            id: u.id,
            name: u.name,
            email: u.email,
            role: u.role,
            status: u.status === "Inactive" ? "Inactive" : "Active",
            avatar: u.avatar ?? (u.name ? u.name.charAt(0).toUpperCase() : "U"),
            permissions: u.permissions ?? [],
            phone: u.phone ?? undefined,
            address: u.address ?? undefined,
          }));
          setUsers(mapped);
        }
      })
      .catch(() => {
        // fall back to localStorage/default handled by load settings
      });
    return () => {
      cancelled = true;
    };
  }, []);

  /* ---------------------------------------
     SAVE SETTINGS
  --------------------------------------- */

  const saveSettings = () => {
    const settings = {
      companyName,
      companyEmail,
      companyPhone,
      companyAddress,
      theme,
      primaryColor,
      compactMode,
      notifications,
      emailNotifications,
      dashboardAnimation,
      companyLogo,
      users,
    };

    localStorage.setItem(
      "devflowSettings",
      JSON.stringify(settings)
    );

    document.documentElement.style.setProperty(
      "--admin-primary",
      primaryColor
    );

    setSavedMessage("Settings saved successfully.");

    setTimeout(() => {
      setSavedMessage("");
    }, 3000);
  };

  /* ---------------------------------------
     RESET SETTINGS
  --------------------------------------- */

  const resetSettings = () => {
    if (
      !window.confirm(
        "Are you sure you want to reset all settings?"
      )
    ) {
      return;
    }

    localStorage.removeItem("devflowSettings");

    setCompanyName("DevFlow Jewellery");
    setCompanyEmail("admin@devflow.com");
    setCompanyPhone("+91 98765 43210");
    setCompanyAddress("Kolkata, West Bengal, India");
    setTheme("light");
    setPrimaryColor("#6d3df5");
    setCompactMode(false);
    setNotifications(true);
    setEmailNotifications(true);
    setDashboardAnimation(true);
    setCompanyLogo(null);
    setUsers(defaultUsers);
    setSavedMessage("Settings have been reset.");

    setTimeout(() => {
      setSavedMessage("");
    }, 3000);
  };

  /* ---------------------------------------
     LOGO UPLOAD
  --------------------------------------- */

  const handleLogoUpload = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Logo size should be less than 2 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setCompanyLogo(reader.result as string);
    };

    reader.readAsDataURL(file);
  };

  /* ---------------------------------------
     USER PERMISSION
  --------------------------------------- */

  const togglePermission = (
    userId: number,
    page: string
  ) => {
    setUsers((currentUsers) =>
      currentUsers.map((user) => {
        if (user.id !== userId) {
          return user;
        }

        const alreadyAllowed =
          user.permissions.includes(page);

        return {
          ...user,
          permissions: alreadyAllowed
            ? user.permissions.filter(
                (permission) => permission !== page
              )
            : [...user.permissions, page],
        };
      })
    );

    if (selectedUser?.id === userId) {
      setSelectedUser((currentUser) => {
        if (!currentUser) return null;

        const alreadyAllowed =
          currentUser.permissions.includes(page);

        return {
          ...currentUser,
          permissions: alreadyAllowed
            ? currentUser.permissions.filter(
                (permission) => permission !== page
              )
            : [...currentUser.permissions, page],
        };
      });
    }
  };

  const allowAllPages = (userId: number) => {
    setUsers((currentUsers) =>
      currentUsers.map((user) =>
        user.id === userId
          ? {
              ...user,
              permissions: [...availablePages],
            }
          : user
      )
    );

    const user = users.find(
      (item) => item.id === userId
    );

    if (user) {
      setSelectedUser({
        ...user,
        permissions: [...availablePages],
      });
    }
  };

  const removeAllPages = (userId: number) => {
    setUsers((currentUsers) =>
      currentUsers.map((user) =>
        user.id === userId
          ? {
              ...user,
              permissions: [],
            }
          : user
      )
    );

    const user = users.find(
      (item) => item.id === userId
    );

    if (user) {
      setSelectedUser({
        ...user,
        permissions: [],
      });
    }
  };

  return (
    <div className="settings-page">

      {/* =====================================
          PAGE HEADER
      ===================================== */}

      <div className="settings-header">

        <div className="settings-title-area">

          <div className="settings-icon">
            ⚙
          </div>

          <div>
            <h1>Application Settings</h1>

            <p>
              Manage your company, dashboard,
              application appearance and user access.
            </p>
          </div>

        </div>

        <div className="settings-actions">

          <button
            className="reset-button"
            onClick={resetSettings}
          >
            ↻ Reset
          </button>

          <button
            className="save-button"
            onClick={saveSettings}
          >
            ✓ Save Changes
          </button>

        </div>

      </div>

      {/* SUCCESS MESSAGE */}

      {savedMessage && (
        <div className="settings-success">
          <span>✓</span>
          {savedMessage}
        </div>
      )}

      {/* =====================================
          SETTINGS LAYOUT
      ===================================== */}

      <div className="settings-layout">

        {/* SIDEBAR */}

        <aside className="settings-sidebar">

          <button
            className={
              activeTab === "general"
                ? "settings-nav active"
                : "settings-nav"
            }
            onClick={() => setActiveTab("general")}
          >
            <span>⚙</span>

            <div>
              <strong>General</strong>
              <small>Company information</small>
            </div>
          </button>

          <button
            className={
              activeTab === "appearance"
                ? "settings-nav active"
                : "settings-nav"
            }
            onClick={() => setActiveTab("appearance")}
          >
            <span>🎨</span>

            <div>
              <strong>Appearance</strong>
              <small>Theme & dashboard</small>
            </div>
          </button>

          <button
            className={
              activeTab === "users"
                ? "settings-nav active"
                : "settings-nav"
            }
            onClick={() => setActiveTab("users")}
          >
            <span>👥</span>

            <div>
              <strong>Users & Access</strong>
              <small>Permissions & roles</small>
            </div>
          </button>

          <button
            className={
              activeTab === "notifications"
                ? "settings-nav active"
                : "settings-nav"
            }
            onClick={() => setActiveTab("notifications")}
          >
            <span>🔔</span>

            <div>
              <strong>Notifications</strong>
              <small>Alerts & messages</small>
            </div>
          </button>

          <div className="settings-sidebar-footer">

            <div className="security-icon">
              🔐
            </div>

            <div>
              <strong>Administrator</strong>

              <small>
                You have full access
              </small>
            </div>

          </div>

        </aside>

        {/* CONTENT */}

        <main className="settings-content">

          {/* =====================================
              GENERAL
          ===================================== */}

          {activeTab === "general" && (
            <section className="settings-section">

              <div className="section-heading">

                <div>
                  <h2>Company Information</h2>

                  <p>
                    Update your company details and
                    branding information.
                  </p>
                </div>

              </div>

              {/* LOGO */}

              <div className="company-logo-section">

                <div className="company-logo">

                  {companyLogo ? (
                    <img
                      src={companyLogo}
                      alt="Company Logo"
                    />
                  ) : (
                    <span>💎</span>
                  )}

                </div>

                <div className="logo-information">

                  <h3>Company Logo</h3>

                  <p>
                    Upload your company logo.
                    Recommended size 512 × 512px.
                  </p>

                  <div className="logo-buttons">

                    <label
                      htmlFor="company-logo-upload"
                      className="upload-button"
                    >
                      📷 Change Logo
                    </label>

                    <input
                      id="company-logo-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      hidden
                    />

                    {companyLogo && (
                      <button
                        className="remove-logo"
                        onClick={() =>
                          setCompanyLogo(null)
                        }
                      >
                        Remove
                      </button>
                    )}

                  </div>

                </div>

              </div>

              {/* COMPANY FORM */}

              <div className="form-grid">

                <div className="settings-field">

                  <label>
                    Company Name
                    <span>*</span>
                  </label>

                  <input
                    value={companyName}
                    onChange={(e) =>
                      setCompanyName(e.target.value)
                    }
                    placeholder="Enter company name"
                  />

                </div>

                <div className="settings-field">

                  <label>
                    Company Email
                    <span>*</span>
                  </label>

                  <input
                    type="email"
                    value={companyEmail}
                    onChange={(e) =>
                      setCompanyEmail(e.target.value)
                    }
                    placeholder="company@example.com"
                  />

                </div>

                <div className="settings-field">

                  <label>
                    Phone Number
                  </label>

                  <input
                    value={companyPhone}
                    onChange={(e) =>
                      setCompanyPhone(e.target.value)
                    }
                    placeholder="+91 XXXXX XXXXX"
                  />

                </div>

                <div className="settings-field">

                  <label>
                    Country
                  </label>

                  <select defaultValue="India">
                    <option>India</option>
                    <option>United States</option>
                    <option>United Kingdom</option>
                    <option>Australia</option>
                    <option>Canada</option>
                  </select>

                </div>

                <div className="settings-field full-width">

                  <label>
                    Company Address
                  </label>

                  <textarea
                    rows={4}
                    value={companyAddress}
                    onChange={(e) =>
                      setCompanyAddress(e.target.value)
                    }
                    placeholder="Enter company address"
                  />

                </div>

              </div>

            </section>
          )}

          {/* =====================================
              APPEARANCE
          ===================================== */}

          {activeTab === "appearance" && (
            <section className="settings-section">

              <div className="section-heading">

                <div>
                  <h2>Appearance & Theme</h2>

                  <p>
                    Customize how your jewellery
                    management application looks.
                  </p>
                </div>

              </div>

              {/* THEME */}

              <div className="setting-card">

                <div className="setting-card-header">

                  <div className="setting-card-icon">
                    🎨
                  </div>

                  <div>
                    <h3>Application Theme</h3>

                    <p>
                      Choose the appearance of the
                      application.
                    </p>
                  </div>

                </div>

                <div className="theme-options">

                  <button
                    className={
                      theme === "light"
                        ? "theme-option selected"
                        : "theme-option"
                    }
                    onClick={() => setTheme("light")}
                  >
                    <div className="theme-preview light-preview">
                      <div></div>
                      <div></div>
                      <div></div>
                    </div>

                    <strong>Light</strong>

                    <span>
                      Clean and bright
                    </span>
                  </button>

                  <button
                    className={
                      theme === "dark"
                        ? "theme-option selected"
                        : "theme-option"
                    }
                    onClick={() => setTheme("dark")}
                  >
                    <div className="theme-preview dark-preview">
                      <div></div>
                      <div></div>
                      <div></div>
                    </div>

                    <strong>Dark</strong>

                    <span>
                      Easy on the eyes
                    </span>
                  </button>

                  <button
                    className={
                      theme === "system"
                        ? "theme-option selected"
                        : "theme-option"
                    }
                    onClick={() =>
                      setTheme("system")
                    }
                  >
                    <div className="theme-preview system-preview">
                      <div></div>
                      <div></div>
                      <div></div>
                    </div>

                    <strong>System</strong>

                    <span>
                      Follow device
                    </span>
                  </button>

                </div>

              </div>

              {/* COLOR */}

              <div className="setting-card">

                <div className="setting-card-header">

                  <div className="setting-card-icon">
                    ✨
                  </div>

                  <div>
                    <h3>Primary Color</h3>

                    <p>
                      Choose your application
                      accent color.
                    </p>
                  </div>

                </div>

                <div className="color-options">

                  {[
                    "#6d3df5",
                    "#2563eb",
                    "#059669",
                    "#d97706",
                    "#dc2626",
                    "#db2777",
                  ].map((color) => (
                    <button
                      key={color}
                      className={
                        primaryColor === color
                          ? "color-option selected"
                          : "color-option"
                      }
                      style={{
                        backgroundColor: color,
                      }}
                      onClick={() =>
                        setPrimaryColor(color)
                      }
                      aria-label={`Select ${color}`}
                    >
                      {primaryColor === color && "✓"}
                    </button>
                  ))}

                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) =>
                      setPrimaryColor(
                        e.target.value
                      )
                    }
                    className="custom-color"
                  />

                </div>

              </div>

              {/* DASHBOARD */}

              <div className="setting-card">

                <div className="setting-card-header">

                  <div className="setting-card-icon">
                    📊
                  </div>

                  <div>
                    <h3>Dashboard Preferences</h3>

                    <p>
                      Control the dashboard experience.
                    </p>
                  </div>

                </div>

                <div className="toggle-list">

                  <div className="toggle-row">

                    <div>
                      <strong>
                        Compact Mode
                      </strong>

                      <p>
                        Reduce spacing between
                        dashboard elements.
                      </p>
                    </div>

                    <button
                      className={
                        compactMode
                          ? "toggle active"
                          : "toggle"
                      }
                      onClick={() =>
                        setCompactMode(
                          !compactMode
                        )
                      }
                    >
                      <span></span>
                    </button>

                  </div>

                  <div className="toggle-row">

                    <div>
                      <strong>
                        Dashboard Animations
                      </strong>

                      <p>
                        Enable smooth animations
                        and transitions.
                      </p>
                    </div>

                    <button
                      className={
                        dashboardAnimation
                          ? "toggle active"
                          : "toggle"
                      }
                      onClick={() =>
                        setDashboardAnimation(
                          !dashboardAnimation
                        )
                      }
                    >
                      <span></span>
                    </button>

                  </div>

                </div>

              </div>

            </section>
          )}

          {/* =====================================
              USERS
          ===================================== */}

          {activeTab === "users" && (
            <section className="settings-section">

              <div className="section-heading">

                <div>
                  <h2>Users & Access Control</h2>

                  <p>
                    Manage users and control which
                    pages they can access.
                  </p>
                </div>

                <button
                  className="add-user-button"
                  onClick={() => setShowAddUserModal(true)}
                >
                  + Add User
                </button>

              </div>

              <div className="users-layout">

                {/* USERS */}

                <div className="users-list">

                  {users.map((user) => (
                    <button
                      key={user.id}
                      className={
                        selectedUser?.id === user.id
                          ? "user-access-card selected"
                          : "user-access-card"
                      }
                      onClick={() =>
                        setSelectedUser(user)
                      }
                    >

                      <div className="access-avatar">
                        {user.avatar}
                      </div>

                      <div className="access-user-info">

                        <strong>
                          {user.name}
                        </strong>

                        <span>
                          {user.email}
                        </span>

                        <small>
                          {user.role}
                        </small>

                      </div>

                      <div
                        className={
                          user.status === "Active"
                            ? "status-dot active"
                            : "status-dot"
                        }
                      ></div>

                    </button>
                  ))}

                </div>

                {/* PERMISSION PANEL */}

                <div className="permission-panel">

                  {!selectedUser ? (
                    <div className="empty-permission">

                      <div>
                        👥
                      </div>

                      <h3>
                        Select a user
                      </h3>

                      <p>
                        Select a user from the
                        left to manage their
                        page permissions.
                      </p>

                    </div>
                  ) : (
                    <>
                      <div className="permission-header">

                        <div>

                          <h3>
                            Page Permissions
                          </h3>

                          <p>
                            Control access for{" "}
                            <strong>
                              {selectedUser.name}
                            </strong>
                          </p>

                        </div>

                        <div className="permission-actions">

                          <button
                            onClick={() =>
                              allowAllPages(
                                selectedUser.id
                              )
                            }
                          >
                            Allow All
                          </button>

                          <button
                            onClick={() =>
                              removeAllPages(
                                selectedUser.id
                              )
                            }
                          >
                            Remove All
                          </button>

                        </div>

                      </div>

                      <div className="permission-list">

                        {availablePages.map(
                          (page) => (
                            <div
                              className="permission-row"
                              key={page}
                            >

                              <div className="permission-page">

                                <div className="page-icon">
                                  {page ===
                                  "Dashboard"
                                    ? "⌂"
                                    : page ===
                                      "Employees"
                                    ? "♙"
                                    : page ===
                                      "Reports"
                                    ? "▤"
                                    : page ===
                                      "Users"
                                    ? "👥"
                                    : "◆"}
                                </div>

                                <div>
                                  <strong>
                                    {page}
                                  </strong>

                                  <small>
                                    Allow user to
                                    access this page
                                  </small>
                                </div>

                              </div>

                              <button
                                className={
                                  selectedUser.permissions.includes(
                                    page
                                  )
                                    ? "permission-toggle active"
                                    : "permission-toggle"
                                }
                                onClick={() =>
                                  togglePermission(
                                    selectedUser.id,
                                    page
                                  )
                                }
                              >
                                <span></span>
                              </button>

                            </div>
                          )
                        )}

                      </div>
                    </>
                  )}

                </div>

              </div>

            </section>
          )}

          {/* =====================================
              NOTIFICATIONS
          ===================================== */}

          {activeTab === "notifications" && (
            <section className="settings-section">

              <div className="section-heading">

                <div>

                  <h2>
                    Notification Settings
                  </h2>

                  <p>
                    Configure system alerts and
                    notification preferences.
                  </p>

                </div>

              </div>

              <div className="setting-card">

                <div className="toggle-list">

                  <div className="toggle-row">

                    <div className="notification-setting">

                      <div className="setting-card-icon">
                        🔔
                      </div>

                      <div>
                        <strong>
                          System Notifications
                        </strong>

                        <p>
                          Receive notifications about
                          important system activities.
                        </p>
                      </div>

                    </div>

                    <button
                      className={
                        notifications
                          ? "toggle active"
                          : "toggle"
                      }
                      onClick={() =>
                        setNotifications(
                          !notifications
                        )
                      }
                    >
                      <span></span>
                    </button>

                  </div>

                  <div className="toggle-row">

                    <div className="notification-setting">

                      <div className="setting-card-icon">
                        ✉
                      </div>

                      <div>
                        <strong>
                          Email Notifications
                        </strong>

                        <p>
                          Receive important updates
                          through email.
                        </p>
                      </div>

                    </div>

                    <button
                      className={
                        emailNotifications
                          ? "toggle active"
                          : "toggle"
                      }
                      onClick={() =>
                        setEmailNotifications(
                          !emailNotifications
                        )
                      }
                    >
                      <span></span>
                    </button>

                  </div>

                  <div className="toggle-row">

                    <div className="notification-setting">

                      <div className="setting-card-icon">
                        📦
                      </div>

                      <div>
                        <strong>
                          Low Stock Alerts
                        </strong>

                        <p>
                          Get notified when jewellery
                          stone stock becomes low.
                        </p>
                      </div>

                    </div>

                    <button
                      className="toggle active"
                    >
                      <span></span>
                    </button>

                  </div>

                  <div className="toggle-row">

                    <div className="notification-setting">

                      <div className="setting-card-icon">
                        👥
                      </div>

                      <div>
                        <strong>
                          Employee Attendance
                        </strong>

                        <p>
                          Receive alerts about employee
                          attendance.
                        </p>
                      </div>

                    </div>

                    <button
                      className="toggle active"
                    >
                      <span></span>
                    </button>

                  </div>

                </div>

              </div>

            </section>
          )}

        </main>

       {showAddUserModal && (
  <div className="modal-overlay" onClick={() => setShowAddUserModal(false)}>
    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
      <div className="modal-header">
        <h3>Add New User</h3>
        <button
          type="button"
          className="modal-close-btn"
          onClick={() => setShowAddUserModal(false)}
          aria-label="Close"
        >
          ×
        </button>
      </div>

      <form onSubmit={handleAddUser}>
        <div className="modal-body">
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="fullName">Full Name</label>
              <input
                id="fullName"
                type="text"
                placeholder="Enter user full name"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                placeholder="user@example.com"
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone</label>
              <input
                id="phone"
                type="tel"
                placeholder="Enter phone number"
                value={newUserPhone}
                onChange={(e) => setNewUserPhone(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="role">Role</label>
              <select
                id="role"
                value={newUserRole}
                onChange={(e) => setNewUserRole(e.target.value)}
              >
                <option value="Staff">Staff</option>
                <option value="Manager">Manager</option>
                <option value="Administrator">Administrator</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="password-input-wrap">
                <input
                  id="password"
                  type={showNewUserPassword ? "text" : "password"}
                  placeholder="Enter password"
                  value={newUserPassword}
                  onChange={(e) => setNewUserPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowNewUserPassword((v) => !v)}
                  aria-label="Toggle password visibility"
                >
                  {showNewUserPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="address">Address</label>
              <input
                id="address"
                type="text"
                placeholder="Enter address"
                value={newUserAddress}
                onChange={(e) => setNewUserAddress(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setShowAddUserModal(false)}
          >
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            Save User
          </button>
        </div>
      </form>
    </div>
  </div>
)}

      </div>

    </div>
  );
}

export default Settings;