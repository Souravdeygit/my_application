import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Profile.css";
import { apiRequest } from "./apiClient";

interface ApiProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  jobTitle: string;
  department: string;
  location: string;
  joiningDate: string;
  role: string;
  employeeId: string;
  bio: string;
  photo?: string | null;
}

interface ApiProfileResponse {
  success: boolean;
  message?: string;
  data?: ApiProfile;
}

interface ProfileData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  jobTitle: string;
  department: string;
  location: string;
  joiningDate: string;
  role: string;
  employeeId: string;
  bio: string;
}

const defaultProfile: ProfileData = {
  firstName: "",
  lastName: "",
  email: "_",
  phone: "+91 ",
  jobTitle: "_",
  department: "_",
  location: "",
  joiningDate: "_",
  role: "_",
  employeeId: "_",
  bio: "Managing jewellery operations, employees, stone inventory and business reports.",
};

const Profile = () => {
  const navigate = useNavigate();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [profile, setProfile] =
    useState<ProfileData>(defaultProfile);

  const [savedProfile, setSavedProfile] =
    useState<ProfileData>(defaultProfile);

  const [profilePhoto, setProfilePhoto] =
    useState<string>("");

  const [isEditing, setIsEditing] =
    useState(false);

  const [showPassword, setShowPassword] =
    useState(false);

  const [password, setPassword] = useState({
    current: "",
    newPassword: "",
    confirm: "",
  });

  const [passwordMessage, setPasswordMessage] =
    useState("");

  const [saveMessage, setSaveMessage] =
    useState("");

  /* =========================================
     LOAD PROFILE
  ========================================= */

  useEffect(() => {
    let cancelled = false;
    apiRequest<ApiProfileResponse>("/api/profile")
      .then((result) => {
        if (cancelled) return;
        if (result.data) {
          const p: ProfileData = {
            firstName: result.data.firstName ?? defaultProfile.firstName,
            lastName: result.data.lastName ?? defaultProfile.lastName,
            email: result.data.email ?? defaultProfile.email,
            phone: result.data.phone ?? defaultProfile.phone,
            jobTitle: result.data.jobTitle ?? defaultProfile.jobTitle,
            department: result.data.department ?? defaultProfile.department,
            location: result.data.location ?? defaultProfile.location,
            joiningDate: result.data.joiningDate ?? defaultProfile.joiningDate,
            role: result.data.role ?? defaultProfile.role,
            employeeId: result.data.employeeId ?? defaultProfile.employeeId,
            bio: result.data.bio ?? defaultProfile.bio,
          };
          setProfile(p);
          setSavedProfile(p);
          if (result.data.photo) setProfilePhoto(result.data.photo);
        }
      })
      .catch(() => {
        const storedProfile = localStorage.getItem("devflow_profile");
        const storedPhoto = localStorage.getItem("devflow_profile_photo");
        if (storedProfile) {
          try {
            const parsedProfile = JSON.parse(storedProfile);
            setProfile(parsedProfile);
            setSavedProfile(parsedProfile);
          } catch {
            console.log("Unable to load profile");
          }
        }
        if (storedPhoto) setProfilePhoto(storedPhoto);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  /* =========================================
     HANDLE INPUT
  ========================================= */

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  /* =========================================
     PROFILE PHOTO
  ========================================= */

  const handlePhotoClick = () => {
    fileInputRef.current?.click();
  };

  const handlePhotoChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Please select an image smaller than 5 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result as string;

      setProfilePhoto(result);

      localStorage.setItem(
        "devflow_profile_photo",
        result
      );
    };

    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    setProfilePhoto("");

    localStorage.removeItem(
      "devflow_profile_photo"
    );

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  /* =========================================
     SAVE PROFILE
  ========================================= */

  const handleSave = async () => {
    try {
      await apiRequest<ApiProfileResponse>("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...profile, photo: profilePhoto }),
      });

      setSavedProfile(profile);

      setIsEditing(false);

      setSaveMessage("Profile updated successfully.");

      setTimeout(() => {
        setSaveMessage("");
      }, 3000);
    } catch (err) {
      setSaveMessage(err instanceof Error ? err.message : "Failed to save profile.");
    }
  };

  /* =========================================
     CANCEL
  ========================================= */

  const handleCancel = () => {
    setProfile(savedProfile);

    setIsEditing(false);
  };

  /* =========================================
     PASSWORD
  ========================================= */

  const handlePasswordChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target;

    setPassword((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handlePasswordSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!password.current) {
      setPasswordMessage(
        "Please enter your current password."
      );
      return;
    }

    if (password.newPassword.length < 6) {
      setPasswordMessage(
        "New password must contain at least 6 characters."
      );
      return;
    }

    if (password.newPassword !== password.confirm) {
      setPasswordMessage(
        "New passwords do not match."
      );
      return;
    }

    try {
      await apiRequest<ApiProfileResponse>("/api/profile/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: password.current,
          newPassword: password.newPassword,
        }),
      });

      setPasswordMessage(
        "Password updated successfully."
      );

      setPassword({
        current: "",
        newPassword: "",
        confirm: "",
      });

      setShowPassword(false);

      setTimeout(() => {
        setPasswordMessage("");
      }, 3000);
    } catch (err) {
      setPasswordMessage(
        err instanceof Error ? err.message : "Failed to update password."
      );
    }
  };

  /* =========================================
     INITIALS
  ========================================= */

  const initials =
    `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`
      .toUpperCase();

  /* =========================================
     RENDER
  ========================================= */

  return (
    <div className="profile-page">

      {/* =====================================
          PAGE HEADER
      ===================================== */}

      <div className="profile-page-header">

        <div className="profile-title-section">

          <div className="profile-title-icon">
            👤
          </div>

          <div>
            <span className="profile-eyebrow">
              ACCOUNT MANAGEMENT
            </span>

            <h1>My Profile</h1>

            <p>
              Manage your personal information and
              account settings.
            </p>
          </div>

        </div>

        <button
          className="back-button"
          onClick={() => navigate("/dashboard")}
        >
          ← Back to Dashboard
        </button>

      </div>


      {/* =====================================
          SUCCESS MESSAGE
      ===================================== */}

      {saveMessage && (
        <div className="profile-success">
          <span>✓</span>
          {saveMessage}
        </div>
      )}


      {/* =====================================
          MAIN PROFILE LAYOUT
      ===================================== */}

      <div className="profile-layout">


        {/* ===================================
            LEFT PROFILE CARD
        =================================== */}

        <aside className="profile-sidebar">

          <div className="profile-card">

            <div className="profile-cover">
              <div className="cover-circle cover-one"></div>
              <div className="cover-circle cover-two"></div>
            </div>


            {/* Profile Image */}

            <div className="profile-image-wrapper">

              {profilePhoto ? (
                <img
                  src={profilePhoto}
                  alt="Profile"
                  className="profile-image"
                />
              ) : (
                <div className="profile-image initials">
                  {initials}
                </div>
              )}

              <button
                className="photo-camera"
                onClick={handlePhotoClick}
                type="button"
                title="Change profile photo"
              >
                📷
              </button>

            </div>


            {/* Hidden File Input */}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden-file-input"
            />


            <div className="profile-card-body">

              <h2>
                {profile.firstName} {profile.lastName}
              </h2>

              <p className="profile-job">
                {profile.jobTitle}
              </p>

              <div className="profile-role">
                <span>●</span>
                {profile.role}
              </div>

              <div className="profile-location">
                📍 {profile.location}
              </div>


              <div className="photo-actions">

                <button
                  type="button"
                  className="change-photo-button"
                  onClick={handlePhotoClick}
                >
                  📷 Change Photo
                </button>

                {profilePhoto && (
                  <button
                    type="button"
                    className="remove-photo-button"
                    onClick={removePhoto}
                  >
                    Remove
                  </button>
                )}

              </div>


              <div className="profile-divider"></div>


              {/* Statistics */}

              <div className="profile-stats">

                <div className="profile-stat">
                  <strong>128</strong>
                  <span>Tasks</span>
                </div>

                <div className="stat-divider"></div>

                <div className="profile-stat">
                  <strong>98%</strong>
                  <span>Attendance</span>
                </div>

                <div className="stat-divider"></div>

                <div className="profile-stat">
                  <strong>2.5Y</strong>
                  <span>Experience</span>
                </div>

              </div>

            </div>

          </div>


          {/* Account Status */}

          <div className="account-status-card">

            <div className="status-icon">
              ✓
            </div>

            <div>
              <strong>Account Active</strong>

              <span>
                Your account is active and secure.
              </span>
            </div>

            <div className="active-dot"></div>

          </div>

        </aside>


        {/* ===================================
            RIGHT CONTENT
        =================================== */}

        <main className="profile-content">


          {/* =================================
              PERSONAL INFORMATION
          ================================= */}

          <section className="profile-section">

            <div className="section-header">

              <div className="section-heading">

                <div className="section-icon">
                  👤
                </div>

                <div>
                  <h2>Personal Information</h2>

                  <p>
                    Update your personal details and
                    contact information.
                  </p>
                </div>

              </div>

              {!isEditing && (
                <button
                  className="edit-button"
                  onClick={() => setIsEditing(true)}
                >
                  ✏ Edit Profile
                </button>
              )}

            </div>


            <div className="profile-form">

              {/* First Name */}

              <div className="profile-field">

                <label>
                  First Name
                </label>

                <input
                  type="text"
                  name="firstName"
                  value={profile.firstName}
                  onChange={handleChange}
                  disabled={!isEditing}
                  placeholder="Enter first name"
                />

              </div>


              {/* Last Name */}

              <div className="profile-field">

                <label>
                  Last Name
                </label>

                <input
                  type="text"
                  name="lastName"
                  value={profile.lastName}
                  onChange={handleChange}
                  disabled={!isEditing}
                  placeholder="Enter last name"
                />

              </div>


              {/* Email */}

              <div className="profile-field">

                <label>
                  Email Address
                </label>

                <div className="field-with-icon">

                  <span>✉</span>

                  <input
                    type="email"
                    name="email"
                    value={profile.email}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="Enter email address"
                  />

                </div>

              </div>


              {/* Phone */}

              <div className="profile-field">

                <label>
                  Phone Number
                </label>

                <div className="field-with-icon">

                  <span>☎</span>

                  <input
                    type="tel"
                    name="phone"
                    value={profile.phone}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="Enter phone number"
                  />

                </div>

              </div>


              {/* Job Title */}

              <div className="profile-field">

                <label>
                  Job Title
                </label>

                <input
                  type="text"
                  name="jobTitle"
                  value={profile.jobTitle}
                  onChange={handleChange}
                  disabled={!isEditing}
                  placeholder="Enter job title"
                />

              </div>


              {/* Department */}

              <div className="profile-field">

                <label>
                  Department
                </label>

                <select
                  name="department"
                  value={profile.department}
                  onChange={handleChange}
                  disabled={!isEditing}
                >
                  <option>
                    Jewellery Management
                  </option>

                  <option>
                    Jewellery Manufacturing
                  </option>

                  <option>
                    Stone Inventory
                  </option>

                  <option>
                    Human Resources
                  </option>

                  <option>
                    Finance
                  </option>

                  <option>
                    Administration
                  </option>
                </select>

              </div>


              {/* Location */}

              <div className="profile-field">

                <label>
                  Location
                </label>

                <input
                  type="text"
                  name="location"
                  value={profile.location}
                  onChange={handleChange}
                  disabled={!isEditing}
                  placeholder="Enter location"
                />

              </div>


              {/* Joining Date */}

              <div className="profile-field">

                <label>
                  Joining Date
                </label>

                <input
                  type="date"
                  name="joiningDate"
                  value={profile.joiningDate}
                  onChange={handleChange}
                  disabled={!isEditing}
                />

              </div>


              {/* Employee ID */}

              <div className="profile-field">

                <label>
                  Employee ID
                </label>

                <input
                  type="text"
                  value={profile.employeeId}
                  disabled
                />

              </div>


              {/* Bio */}

              <div className="profile-field full-width">

                <label>
                  About Me
                </label>

                <textarea
                  name="bio"
                  value={profile.bio}
                  onChange={handleChange}
                  disabled={!isEditing}
                  placeholder="Write something about yourself..."
                  rows={4}
                />

              </div>

            </div>


            {/* Save buttons */}

            {isEditing && (
              <div className="form-actions">

                <button
                  type="button"
                  className="cancel-button"
                  onClick={handleCancel}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="save-profile-button"
                  onClick={handleSave}
                >
                  ✓ Save Changes
                </button>

              </div>
            )}

          </section>


          {/* =================================
              ACCOUNT INFORMATION
          ================================= */}

          <section className="profile-section">

            <div className="section-header">

              <div className="section-heading">

                <div className="section-icon blue">
                  🛡
                </div>

                <div>
                  <h2>Account Information</h2>

                  <p>
                    Your account and access information.
                  </p>
                </div>

              </div>

            </div>


            <div className="account-info-grid">

              <div className="account-info-item">
                <span>Employee ID</span>
                <strong>{profile.employeeId}</strong>
              </div>

              <div className="account-info-item">
                <span>Account Role</span>
                <strong>{profile.role}</strong>
              </div>

              <div className="account-info-item">
                <span>Department</span>
                <strong>{profile.department}</strong>
              </div>

              <div className="account-info-item">
                <span>Account Status</span>

                <strong className="status-active">
                  ● Active
                </strong>
              </div>

            </div>

          </section>


          {/* =================================
              CHANGE PASSWORD
          ================================= */}

          <section className="profile-section">

            <div className="section-header">

              <div className="section-heading">

                <div className="section-icon orange">
                  🔐
                </div>

                <div>
                  <h2>Password & Security</h2>

                  <p>
                    Keep your account secure with a
                    strong password.
                  </p>
                </div>

              </div>

            </div>


            <form
              className="password-form"
              onSubmit={handlePasswordSubmit}
            >

              {/* Current password */}

              <div className="profile-field">

                <label>
                  Current Password
                </label>

                <div className="password-input">

                  <input
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    name="current"
                    value={password.current}
                    onChange={handlePasswordChange}
                    placeholder="Enter current password"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                  >
                    {showPassword ? "◉" : "◌"}
                  </button>

                </div>

              </div>


              {/* New password */}

              <div className="profile-field">

                <label>
                  New Password
                </label>

                <input
                  type="password"
                  name="newPassword"
                  value={password.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter new password"
                />

              </div>


              {/* Confirm password */}

              <div className="profile-field">

                <label>
                  Confirm Password
                </label>

                <input
                  type="password"
                  name="confirm"
                  value={password.confirm}
                  onChange={handlePasswordChange}
                  placeholder="Confirm new password"
                />

              </div>


              <div className="password-action">

                <button
                  type="submit"
                  className="update-password-button"
                >
                  🔐 Update Password
                </button>

              </div>

            </form>


            {passwordMessage && (
              <div
                className={
                  passwordMessage.includes(
                    "successfully"
                  )
                    ? "password-message success"
                    : "password-message error"
                }
              >
                {passwordMessage}
              </div>
            )}

          </section>


          {/* =================================
              SECURITY NOTICE
          ================================= */}

          <div className="security-notice">

            <div className="security-notice-icon">
              🔒
            </div>

            <div>

              <strong>
                Your information is protected
              </strong>

              <p>
                Your personal information is securely
                stored and only accessible to authorized
                users.
              </p>

            </div>

          </div>

        </main>

      </div>

    </div>
  );
};

export default Profile;