import React, { useCallback, useEffect, useMemo, useState } from "react";
import "./Employees.css";

type AttendanceStatus = "Present" | "Absent" | "Leave" | "Half Day";

interface AttendanceRecord {
  date: string;
  status: AttendanceStatus;
}

type AttendanceMap = Record<number, AttendanceRecord[]>;

interface Employee {
  id: number;
  employeeId: string;
  name: string;
  photo: string;
  designation: string;
  department: string;
  phone: string;
  email: string;
  address: string;
  joiningDate: string;
  dateOfBirth: string;
  gender: string;
  salary: number;
  status: "Active" | "Inactive";
  emergencyContact: string;
}

interface ApiEmployee {
  id: number;
  employeeId: string;
  fullName: string;
  designation?: string | null;
  department?: string | null;
  phone?: string | null;
  email?: string | null;
  dateOfBirth?: string | null;
  gender?: string | null;
  joiningDate?: string | null;
  monthlySalary: number;
  status?: string | null;
  emergencyContact?: string | null;
  address?: string | null;
  photo?: string | null;
  createdAt?: string;
}

interface EmployeeStats {
  totalEmployees: number;
  activeEmployees: number;
  inactiveEmployees: number;
  totalMonthlySalary: number;
}

interface ApiListResponse {
  success: boolean;
  count: number;
  stats?: EmployeeStats;
  data: ApiEmployee[];
  message?: string;
}

interface ApiSingleResponse {
  success: boolean;
  message?: string;
  data?: ApiEmployee;
}

const ATTENDANCE_STORAGE_KEY = "devflow_employee_attendance";

const BASE_DEPARTMENTS = [
  "Manufacturing",
  "Design",
  "Sales",
  "Accounts",
  "Administration",
  "HR",
];

// Matches LoginPage.tsx
const BASE_URL = (
  import.meta.env.VITE_API_URL || "https://jwlapi.doasp.net"//"http://localhost/JwlApi"
).replace(/\/+$/, "");

const getAuthToken = (): string | null => {
  return localStorage.getItem("token") || sessionStorage.getItem("token");
};

const resolvePhotoUrl = (photo?: string | null): string => {
  if (!photo) return "";
  if (
    photo.startsWith("http://") ||
    photo.startsWith("https://") ||
    photo.startsWith("data:")
  ) {
    return photo;
  }
  return `${BASE_URL}${photo.startsWith("/") ? photo : `/${photo}`}`;
};

const toDateInputValue = (value?: string | null): string => {
  if (!value) return "";
  return value.split("T")[0];
};

const mapApiEmployee = (item: ApiEmployee): Employee => ({
  id: item.id,
  employeeId: item.employeeId ?? "",
  name: item.fullName ?? "",
  photo: resolvePhotoUrl(item.photo),
  designation: item.designation ?? "",
  department: item.department ?? "",
  phone: item.phone ?? "",
  email: item.email ?? "",
  address: item.address ?? "",
  joiningDate: toDateInputValue(item.joiningDate),
  dateOfBirth: toDateInputValue(item.dateOfBirth),
  gender: item.gender ?? "",
  salary: Number(item.monthlySalary ?? 0),
  status: item.status === "Inactive" ? "Inactive" : "Active",
  emergencyContact: item.emergencyContact ?? "",
});

const emptyEmployee: Employee = {
  id: 0,
  employeeId: "",
  name: "",
  photo: "",
  designation: "",
  department: "",
  phone: "",
  email: "",
  address: "",
  joiningDate: "",
  dateOfBirth: "",
  gender: "",
  salary: 0,
  status: "Active",
  emergencyContact: "",
};

const emptyStats: EmployeeStats = {
  totalEmployees: 0,
  activeEmployees: 0,
  inactiveEmployees: 0,
  totalMonthlySalary: 0,
};

const buildEmployeeFormData = (
  employee: Employee,
  photoFile: File | null
): FormData => {
  const formData = new FormData();
  formData.append("EmployeeId", employee.employeeId.trim());
  formData.append("FullName", employee.name.trim());
  formData.append("Designation", employee.designation.trim());
  formData.append("Department", employee.department.trim());
  formData.append("Phone", employee.phone.trim());
  formData.append("Email", employee.email.trim());
  if (employee.dateOfBirth) {
    formData.append("DateOfBirth", employee.dateOfBirth);
  }
  formData.append("Gender", employee.gender);
  if (employee.joiningDate) {
    formData.append("JoiningDate", employee.joiningDate);
  }
  formData.append("MonthlySalary", String(Number(employee.salary || 0)));
  formData.append("Status", employee.status || "Active");
  formData.append("EmergencyContact", employee.emergencyContact.trim());
  formData.append("Address", employee.address.trim());
  if (photoFile) {
    formData.append("Photo", photoFile);
  }
  return formData;
};

async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAuthToken();
  if (!token) {
    throw new Error("You are not logged in. Please sign in first.");
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${BASE_URL}${normalizedPath}`;

  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  headers.set("Authorization", `Bearer ${token}`);
  // Do NOT set Content-Type when body is FormData; browser sets boundary automatically

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch (networkError: unknown) {
    if (networkError instanceof DOMException && networkError.name === "AbortError") {
      throw networkError;
    }
    throw new Error(
      `Network/CORS error calling ${url}. If Swagger works at ${BASE_URL}, allow this frontend origin and Authorization header in ASP.NET Core CORS.`
    );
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
    if (response.status === 401) {
      throw new Error("Session expired or unauthorized (401). Please sign in again.");
    }

    let serverMessage = `Request failed with status ${response.status}`;

    if (typeof parsed === "object" && parsed !== null) {
      const obj = parsed as {
        message?: unknown;
        title?: unknown;
        errors?: Record<string, string[]>;
      };

      if (typeof obj.message === "string" && obj.message.trim()) {
        serverMessage = obj.message;
      } else if (obj.errors && typeof obj.errors === "object") {
        const validationMessages = Object.values(obj.errors).flat().join(" ");
        serverMessage = validationMessages || serverMessage;
      } else if (typeof obj.title === "string" && obj.title.trim()) {
        serverMessage = obj.title;
      }
    }

    throw new Error(serverMessage);
  }

  return (parsed ?? {}) as T;
}

const today = () => {
  return new Date().toISOString().split("T")[0];
};

const formatDate = (date: string) => {
  if (!date) return "-";
  const normalized = toDateInputValue(date);
  const parsed = new Date(`${normalized}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return normalized;

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

const getInitials = (name: string) => {
  if (!name.trim()) return "NA";
  return name
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0))
    .join("")
    .substring(0, 2)
    .toUpperCase();
};

const Employees: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [stats, setStats] = useState<EmployeeStats>(emptyStats);
  const [knownDepartments, setKnownDepartments] =
    useState<string[]>(BASE_DEPARTMENTS);

  // Attendance is kept in localStorage because EmployeesController has no attendance API yet
  const [attendanceMap, setAttendanceMap] = useState<AttendanceMap>(() => {
    try {
      const saved = localStorage.getItem(ATTENDANCE_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as AttendanceMap) : {};
    } catch {
      return {};
    }
  });

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [departmentFilter, setDepartmentFilter] = useState("All");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [editingEmployee, setEditingEmployee] =
    useState<Employee>(emptyEmployee);
  const [selectedPhotoFile, setSelectedPhotoFile] = useState<File | null>(null);

  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null
  );
  const [attendanceDate, setAttendanceDate] = useState(today());

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    localStorage.setItem(
      ATTENDANCE_STORAGE_KEY,
      JSON.stringify(attendanceMap)
    );
  }, [attendanceMap]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);

    return () => window.clearTimeout(timer);
  }, [search]);

  const fetchEmployees = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setIsLoading(true);
        setError("");

        const params = new URLSearchParams();
        if (debouncedSearch) {
          params.set("search", debouncedSearch);
        }
        if (departmentFilter !== "All") {
          params.set("department", departmentFilter);
        }
        if (statusFilter !== "All") {
          params.set("status", statusFilter);
        }

        const queryString = params.toString();
        const path = queryString
          ? `/api/employees?${queryString}`
          : "/api/employees";

        const result = await apiRequest<ApiListResponse>(path, {
          method: "GET",
          signal,
        });

        const mapped = Array.isArray(result.data)
          ? result.data.map(mapApiEmployee)
          : [];

        setEmployees(mapped);

        if (result.stats) {
          setStats(result.stats);
        } else {
          setStats({
            totalEmployees: mapped.length,
            activeEmployees: mapped.filter((e) => e.status === "Active").length,
            inactiveEmployees: mapped.filter((e) => e.status === "Inactive")
              .length,
            totalMonthlySalary: mapped.reduce(
              (sum, e) => sum + Number(e.salary || 0),
              0
            ),
          });
        }

        setKnownDepartments((prev) => {
          const merged = new Set(prev);
          mapped.forEach((emp) => {
            if (emp.department.trim()) {
              merged.add(emp.department.trim());
            }
          });
          return Array.from(merged);
        });
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setError(
          err instanceof Error ? err.message : "Failed to load employees."
        );
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [debouncedSearch, departmentFilter, statusFilter]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchEmployees(controller.signal);
    return () => controller.abort();
  }, [fetchEmployees]);

  const departments = useMemo(() => {
    return ["All", ...knownDepartments];
  }, [knownDepartments]);

  const getEmployeeAttendance = (employeeId: number): AttendanceRecord[] => {
    return attendanceMap[employeeId] ?? [];
  };

  const getAttendanceForDate = (
    employeeId: number,
    date: string
  ): AttendanceStatus | null => {
    const record = getEmployeeAttendance(employeeId).find(
      (item) => item.date === date
    );
    return record ? record.status : null;
  };

  const getAttendanceCount = (
    employeeId: number,
    status: AttendanceStatus
  ) => {
    return getEmployeeAttendance(employeeId).filter(
      (item) => item.status === status
    ).length;
  };

  const presentToday = useMemo(() => {
    const todayStr = today();
    return Object.values(attendanceMap).filter((records) =>
      records.some(
        (record) => record.date === todayStr && record.status === "Present"
      )
    ).length;
  }, [attendanceMap]);

  const openAddEmployee = () => {
    setIsEditing(false);
    setFormError("");
    setSelectedPhotoFile(null);
    setEditingEmployee({
      ...emptyEmployee,
      employeeId: `EMP${String(stats.totalEmployees + 1).padStart(3, "0")}`,
    });
    setShowEmployeeModal(true);
  };

  const openEditEmployee = (employee: Employee) => {
    setIsEditing(true);
    setFormError("");
    setSelectedPhotoFile(null);
    setEditingEmployee({ ...employee });
    setShowEmployeeModal(true);
  };

  const handleInputChange = (
    field: keyof Employee,
    value: string | number
  ) => {
    setEditingEmployee((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setSelectedPhotoFile(file);

    const reader = new FileReader();
    reader.onload = () => {
      setEditingEmployee((previous) => ({
        ...previous,
        photo: String(reader.result),
      }));
    };
    reader.readAsDataURL(file);
  };

  const saveEmployee = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError("");

    if (!editingEmployee.employeeId.trim()) {
      setFormError("Please enter employee ID.");
      return;
    }

    if (!editingEmployee.name.trim()) {
      setFormError("Please enter employee name.");
      return;
    }

    try {
      setIsSaving(true);
      const formData = buildEmployeeFormData(
        editingEmployee,
        selectedPhotoFile
      );

      if (isEditing && editingEmployee.id > 0) {
        await apiRequest<ApiSingleResponse>(
          `/api/employees/${editingEmployee.id}`,
          {
            method: "PUT",
            body: formData,
          }
        );
      } else {
        await apiRequest<ApiSingleResponse>("/api/employees", {
          method: "POST",
          body: formData,
        });
      }

      setShowEmployeeModal(false);
      setSelectedPhotoFile(null);
      await fetchEmployees();
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Failed to save employee."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDelete = (employee: Employee) => {
    setEmployeeToDelete(employee);
    setShowDeleteConfirm(true);
  };

  const deleteEmployee = async () => {
    if (!employeeToDelete) return;

    try {
      setIsDeleting(true);
      setError("");

      await apiRequest<ApiSingleResponse>(
        `/api/employees/${employeeToDelete.id}`,
        {
          method: "DELETE",
        }
      );

      setAttendanceMap((prev) => {
        const next = { ...prev };
        delete next[employeeToDelete.id];
        return next;
      });

      setShowDeleteConfirm(false);
      setEmployeeToDelete(null);
      await fetchEmployees();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to delete employee."
      );
      setShowDeleteConfirm(false);
    } finally {
      setIsDeleting(false);
    }
  };

  const openAttendance = (employee: Employee) => {
    setSelectedEmployee(employee);
    setAttendanceDate(today());
    setShowAttendanceModal(true);
  };

  const updateAttendance = (status: AttendanceStatus) => {
    if (!selectedEmployee) return;

    setAttendanceMap((previous) => {
      const existingList = previous[selectedEmployee.id] ?? [];
      const hasRecord = existingList.some(
        (record) => record.date === attendanceDate
      );

      const updatedList = hasRecord
        ? existingList.map((record) =>
            record.date === attendanceDate ? { ...record, status } : record
          )
        : [...existingList, { date: attendanceDate, status }];

      return {
        ...previous,
        [selectedEmployee.id]: updatedList,
      };
    });
  };

  const removeAttendance = () => {
    if (!selectedEmployee) return;

    setAttendanceMap((previous) => {
      const existingList = previous[selectedEmployee.id] ?? [];
      return {
        ...previous,
        [selectedEmployee.id]: existingList.filter(
          (record) => record.date !== attendanceDate
        ),
      };
    });
  };

  const printEmployees = () => {
    window.print();
  };

  return (
    <div className="employee-page">
      {/* PAGE HEADER */}
      <div className="employee-page-header">
        <div>
          <div className="employee-eyebrow">EMPLOYEE MANAGEMENT</div>

          <h1>Employee Details</h1>

          <p>
            Manage employee information, salary, attendance and employment
            details.
          </p>
        </div>

        <div className="employee-header-actions">
          <button
            className="employee-print-button"
            onClick={printEmployees}
          >
            🖨 Print
          </button>

          <button
            className="employee-add-button"
            onClick={openAddEmployee}
          >
            ＋ Add Employee
          </button>
        </div>
      </div>

      {/* ERROR ALERT */}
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

      {/* SUMMARY CARDS */}
      <div className="employee-summary-grid">
        <div className="employee-summary-card">
          <div className="summary-icon purple">👥</div>

          <div>
            <span>Total Employees</span>
            <strong>{stats.totalEmployees}</strong>
          </div>
        </div>

        <div className="employee-summary-card">
          <div className="summary-icon green">✓</div>

          <div>
            <span>Active Employees</span>
            <strong>{stats.activeEmployees}</strong>
          </div>
        </div>

        <div className="employee-summary-card">
          <div className="summary-icon orange">🕘</div>

          <div>
            <span>Present Today</span>
            <strong>{presentToday}</strong>
          </div>
        </div>

        <div className="employee-summary-card">
          <div className="summary-icon gold">₹</div>

          <div>
            <span>Monthly Salary</span>
            <strong>{formatCurrency(stats.totalMonthlySalary)}</strong>
          </div>
        </div>
      </div>

      {/* MAIN CARD */}
      <div className="employee-main-card">
        <div className="employee-card-header">
          <div>
            <div className="small-label">EMPLOYEE RECORDS</div>

            <h2>Employee Management</h2>

            <p>View and manage all employee information.</p>
          </div>

          <div className="employee-count">{employees.length} Employees</div>
        </div>

        {/* FILTERS */}
        <div className="employee-filters">
          <div className="employee-search">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search employee..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={departmentFilter}
            onChange={(event) => setDepartmentFilter(event.target.value)}
          >
            {departments.map((department) => (
              <option key={department} value={department}>
                {department === "All" ? "All Departments" : department}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {/* TABLE */}
        <div className="employee-table-wrapper">
          <table className="employee-table">
            <thead>
              <tr>
                <th>#</th>
                <th>PHOTO</th>
                <th>EMPLOYEE</th>
                <th>DESIGNATION</th>
                <th>DEPARTMENT</th>
                <th>PHONE</th>
                <th>SALARY</th>
                <th>ATTENDANCE</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={10} className="empty-table">
                    <strong>Loading employees...</strong>
                  </td>
                </tr>
              ) : (
                employees.map((employee, index) => {
                  const present = getAttendanceCount(employee.id, "Present");
                  const absent = getAttendanceCount(employee.id, "Absent");

                  return (
                    <tr key={employee.id}>
                      <td>
                        <span className="row-number">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </td>

                      <td>
                        {employee.photo ? (
                          <img
                            src={employee.photo}
                            className="employee-avatar-image"
                            alt={employee.name}
                          />
                        ) : (
                          <div className="employee-avatar">
                            {getInitials(employee.name)}
                          </div>
                        )}
                      </td>

                      <td>
                        <div className="employee-name-cell">
                          <strong>{employee.name}</strong>
                          <span>{employee.employeeId}</span>
                        </div>
                      </td>

                      <td>
                        <span className="designation-text">
                          {employee.designation || "-"}
                        </span>
                      </td>

                      <td>{employee.department || "-"}</td>

                      <td>{employee.phone || "-"}</td>

                      <td>
                        <strong className="salary-text">
                          {formatCurrency(employee.salary)}
                        </strong>
                      </td>

                      <td>
                        <button
                          className="attendance-mini"
                          onClick={() => openAttendance(employee)}
                        >
                          <span className="attendance-present">
                            P {present}
                          </span>

                          <span className="attendance-absent">A {absent}</span>
                        </button>
                      </td>

                      <td>
                        <span
                          className={`employee-status ${
                            employee.status === "Active" ? "active" : "inactive"
                          }`}
                        >
                          <span></span>
                          {employee.status}
                        </span>
                      </td>

                      <td>
                        <div className="action-buttons">
                          <button
                            className="action-button attendance"
                            title="Attendance"
                            onClick={() => openAttendance(employee)}
                          >
                            📅
                          </button>

                          <button
                            className="action-button edit"
                            title="Edit"
                            onClick={() => openEditEmployee(employee)}
                          >
                            ✎
                          </button>

                          <button
                            className="action-button delete"
                            title="Delete"
                            onClick={() => confirmDelete(employee)}
                          >
                            🗑
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}

              {!isLoading && employees.length === 0 && (
                <tr>
                  <td colSpan={10} className="empty-table">
                    <div className="empty-icon">👤</div>
                    <strong>No employees found</strong>
                    <span>Try changing your search or filters.</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* FOOTER */}
        <div className="employee-table-footer">
          <div>
            Showing <strong>{employees.length}</strong> of{" "}
            <strong>{stats.totalEmployees}</strong> employees
          </div>

          <div className="employee-footer-right">
            Inactive: <strong>{stats.inactiveEmployees}</strong>
          </div>
        </div>
      </div>

      {/* EMPLOYEE MODAL */}
      {showEmployeeModal && (
        <div
          className="employee-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSaving) {
              setShowEmployeeModal(false);
            }
          }}
        >
          <div className="employee-modal">
            <div className="modal-header">
              <div>
                <div className="small-label">EMPLOYEE INFORMATION</div>

                <h2>{isEditing ? "Edit Employee" : "Add Employee"}</h2>

                <p>Enter employee details below.</p>
              </div>

              <button
                type="button"
                className="modal-close"
                disabled={isSaving}
                onClick={() => setShowEmployeeModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={saveEmployee}>
              {formError && (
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
                  {formError}
                </div>
              )}

              {/* PHOTO */}
              <div className="photo-upload-section">
                <div className="large-profile-photo">
                  {editingEmployee.photo ? (
                    <img src={editingEmployee.photo} alt="Employee" />
                  ) : (
                    <span>
                      {editingEmployee.name
                        ? getInitials(editingEmployee.name)
                        : "👤"}
                    </span>
                  )}
                </div>

                <div className="photo-upload-info">
                  <strong>Employee Photo</strong>

                  <p>Upload JPG, PNG or WEBP image.</p>

                  <label className="upload-photo-button">
                    📷 Change Photo
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handlePhotoChange}
                    />
                  </label>
                </div>
              </div>

              {/* FORM GRID */}
              <div className="employee-form-grid">
                <div className="form-field">
                  <label>Employee ID *</label>

                  <input
                    value={editingEmployee.employeeId}
                    onChange={(event) =>
                      handleInputChange("employeeId", event.target.value)
                    }
                    placeholder="EMP001"
                  />
                </div>

                <div className="form-field">
                  <label>Full Name *</label>

                  <input
                    value={editingEmployee.name}
                    onChange={(event) =>
                      handleInputChange("name", event.target.value)
                    }
                    placeholder="Enter employee name"
                  />
                </div>

                <div className="form-field">
                  <label>Designation</label>

                  <input
                    value={editingEmployee.designation}
                    onChange={(event) =>
                      handleInputChange("designation", event.target.value)
                    }
                    placeholder="e.g. Goldsmith"
                  />
                </div>

                <div className="form-field">
                  <label>Department</label>

                  <select
                    value={editingEmployee.department}
                    onChange={(event) =>
                      handleInputChange("department", event.target.value)
                    }
                  >
                    <option value="">Select Department</option>
                    {BASE_DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label>Phone Number</label>

                  <input
                    value={editingEmployee.phone}
                    onChange={(event) =>
                      handleInputChange("phone", event.target.value)
                    }
                    placeholder="9876543210"
                  />
                </div>

                <div className="form-field">
                  <label>Email</label>

                  <input
                    type="email"
                    value={editingEmployee.email}
                    onChange={(event) =>
                      handleInputChange("email", event.target.value)
                    }
                    placeholder="employee@example.com"
                  />
                </div>

                <div className="form-field">
                  <label>Date of Birth</label>

                  <input
                    type="date"
                    value={editingEmployee.dateOfBirth}
                    onChange={(event) =>
                      handleInputChange("dateOfBirth", event.target.value)
                    }
                  />
                </div>

                <div className="form-field">
                  <label>Gender</label>

                  <select
                    value={editingEmployee.gender}
                    onChange={(event) =>
                      handleInputChange("gender", event.target.value)
                    }
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-field">
                  <label>Joining Date</label>

                  <input
                    type="date"
                    value={editingEmployee.joiningDate}
                    onChange={(event) =>
                      handleInputChange("joiningDate", event.target.value)
                    }
                  />
                </div>

                <div className="form-field">
                  <label>Monthly Salary</label>

                  <div className="salary-input">
                    <span>₹</span>

                    <input
                      type="number"
                      min="0"
                      value={editingEmployee.salary}
                      onChange={(event) =>
                        handleInputChange("salary", Number(event.target.value))
                      }
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label>Employment Status</label>

                  <select
                    value={editingEmployee.status}
                    onChange={(event) =>
                      handleInputChange(
                        "status",
                        event.target.value as "Active" | "Inactive"
                      )
                    }
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div className="form-field">
                  <label>Emergency Contact</label>

                  <input
                    value={editingEmployee.emergencyContact}
                    onChange={(event) =>
                      handleInputChange("emergencyContact", event.target.value)
                    }
                    placeholder="Emergency phone"
                  />
                </div>

                <div className="form-field full-width">
                  <label>Address</label>

                  <textarea
                    rows={3}
                    value={editingEmployee.address}
                    onChange={(event) =>
                      handleInputChange("address", event.target.value)
                    }
                    placeholder="Employee address"
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="cancel-button"
                  disabled={isSaving}
                  onClick={() => setShowEmployeeModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-button"
                  disabled={isSaving}
                  style={{ opacity: isSaving ? 0.7 : 1 }}
                >
                  {isSaving ? "Saving..." : "✓ Save Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ATTENDANCE MODAL */}
      {showAttendanceModal && selectedEmployee && (
        <div
          className="employee-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowAttendanceModal(false);
            }
          }}
        >
          <div className="attendance-modal">
            <div className="modal-header">
              <div className="attendance-person">
                {selectedEmployee.photo ? (
                  <img
                    src={selectedEmployee.photo}
                    alt={selectedEmployee.name}
                  />
                ) : (
                  <div className="employee-avatar large">
                    {getInitials(selectedEmployee.name)}
                  </div>
                )}

                <div>
                  <div className="small-label">ATTENDANCE</div>

                  <h2>{selectedEmployee.name}</h2>

                  <p>
                    {selectedEmployee.employeeId} ·{" "}
                    {selectedEmployee.designation}
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={() => setShowAttendanceModal(false)}
              >
                ×
              </button>
            </div>

            {/* ATTENDANCE SUMMARY */}
            <div className="attendance-summary">
              <div>
                <span>Present</span>
                <strong className="green-text">
                  {getAttendanceCount(selectedEmployee.id, "Present")}
                </strong>
              </div>

              <div>
                <span>Absent</span>
                <strong className="red-text">
                  {getAttendanceCount(selectedEmployee.id, "Absent")}
                </strong>
              </div>

              <div>
                <span>Leave</span>
                <strong className="orange-text">
                  {getAttendanceCount(selectedEmployee.id, "Leave")}
                </strong>
              </div>

              <div>
                <span>Half Day</span>
                <strong>
                  {getAttendanceCount(selectedEmployee.id, "Half Day")}
                </strong>
              </div>
            </div>

            <div className="attendance-date-section">
              <label>Select Date</label>

              <input
                type="date"
                value={attendanceDate}
                onChange={(event) => setAttendanceDate(event.target.value)}
              />
            </div>

            <div className="attendance-current">
              <span>
                Attendance for <strong>{formatDate(attendanceDate)}</strong>
              </span>

              <strong>
                {getAttendanceForDate(selectedEmployee.id, attendanceDate) ||
                  "Not Marked"}
              </strong>
            </div>

            <div className="attendance-buttons">
              <button
                type="button"
                className="attendance-status-button present"
                onClick={() => updateAttendance("Present")}
              >
                <span>✓</span>
                Present
              </button>

              <button
                type="button"
                className="attendance-status-button absent"
                onClick={() => updateAttendance("Absent")}
              >
                <span>×</span>
                Absent
              </button>

              <button
                type="button"
                className="attendance-status-button leave"
                onClick={() => updateAttendance("Leave")}
              >
                <span>◷</span>
                Leave
              </button>

              <button
                type="button"
                className="attendance-status-button half"
                onClick={() => updateAttendance("Half Day")}
              >
                <span>½</span>
                Half Day
              </button>
            </div>

            <div className="attendance-history">
              <div className="history-header">
                <strong>Attendance History</strong>

                <button
                  type="button"
                  onClick={removeAttendance}
                  disabled={
                    !getAttendanceForDate(selectedEmployee.id, attendanceDate)
                  }
                >
                  Remove selected
                </button>
              </div>

              {getEmployeeAttendance(selectedEmployee.id).length === 0 ? (
                <div className="no-attendance">No attendance records yet.</div>
              ) : (
                <div className="attendance-history-list">
                  {[...getEmployeeAttendance(selectedEmployee.id)]
                    .sort((a, b) => b.date.localeCompare(a.date))
                    .slice(0, 10)
                    .map((record) => (
                      <div
                        className="attendance-history-row"
                        key={record.date}
                      >
                        <span>{formatDate(record.date)}</span>

                        <strong
                          className={`history-status ${record.status
                            .toLowerCase()
                            .replace(" ", "-")}`}
                        >
                          {record.status}
                        </strong>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {showDeleteConfirm && employeeToDelete && (
        <div className="employee-modal-overlay">
          <div className="delete-modal">
            <div className="delete-icon">🗑</div>

            <h2>Delete Employee?</h2>

            <p>
              Are you sure you want to delete{" "}
              <strong>{employeeToDelete.name}</strong>?
            </p>

            <div className="delete-actions">
              <button
                type="button"
                className="cancel-button"
                disabled={isDeleting}
                onClick={() => setShowDeleteConfirm(false)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="delete-confirm-button"
                disabled={isDeleting}
                style={{ opacity: isDeleting ? 0.7 : 1 }}
                onClick={deleteEmployee}
              >
                {isDeleting ? "Deleting..." : "Delete Employee"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Employees;