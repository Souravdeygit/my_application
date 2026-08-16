import React, { useEffect, useMemo, useState } from "react";
import "./Employees.css";

type AttendanceStatus = "Present" | "Absent" | "Leave" | "Half Day";

interface AttendanceRecord {
  date: string;
  status: AttendanceStatus;
}

interface Employee {
  id: string;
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
  attendance: AttendanceRecord[];
}

const STORAGE_KEY = "devflow_employees";

const defaultEmployees: Employee[] = [
  {
    id: "1",
    employeeId: "EMP001",
    name: "Rahul Das",
    photo: "",
    designation: "Goldsmith",
    department: "Manufacturing",
    phone: "9876543210",
    email: "rahul@example.com",
    address: "Kolkata, West Bengal",
    joiningDate: "2024-01-15",
    dateOfBirth: "1992-05-10",
    gender: "Male",
    salary: 25000,
    status: "Active",
    emergencyContact: "9876500001",
    attendance: [],
  },
  {
    id: "2",
    employeeId: "EMP002",
    name: "Priya Roy",
    photo: "",
    designation: "Jewellery Designer",
    department: "Design",
    phone: "9876543211",
    email: "priya@example.com",
    address: "Howrah, West Bengal",
    joiningDate: "2023-08-20",
    dateOfBirth: "1995-09-15",
    gender: "Female",
    salary: 30000,
    status: "Active",
    emergencyContact: "9876500002",
    attendance: [],
  },
  {
    id: "3",
    employeeId: "EMP003",
    name: "Amit Ghosh",
    photo: "",
    designation: "Stone Setter",
    department: "Manufacturing",
    phone: "9876543212",
    email: "amit@example.com",
    address: "Salt Lake, Kolkata",
    joiningDate: "2024-03-12",
    dateOfBirth: "1990-02-20",
    gender: "Male",
    salary: 28000,
    status: "Active",
    emergencyContact: "9876500003",
    attendance: [],
  },
];

const emptyEmployee: Employee = {
  id: "",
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
  attendance: [],
};

const today = () => {
  return new Date().toISOString().split("T")[0];
};

const formatDate = (date: string) => {
  if (!date) return "-";

  return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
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
  return name
    .split(" ")
    .map((word) => word.charAt(0))
    .join("")
    .substring(0, 2)
    .toUpperCase();
};

const getAttendanceForDate = (
  employee: Employee,
  date: string
): AttendanceStatus | null => {
  const record = employee.attendance.find((item) => item.date === date);
  return record ? record.status : null;
};

const getAttendanceCount = (
  employee: Employee,
  status: AttendanceStatus
) => {
  return employee.attendance.filter(
    (item) => item.status === status
  ).length;
};

const Employees: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        return JSON.parse(saved);
      }

      return defaultEmployees;
    } catch {
      return defaultEmployees;
    }
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [departmentFilter, setDepartmentFilter] = useState("All");

  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);

  const [editingEmployee, setEditingEmployee] =
    useState<Employee>(emptyEmployee);

  const [selectedEmployee, setSelectedEmployee] =
    useState<Employee | null>(null);

  const [attendanceDate, setAttendanceDate] = useState(today());

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] =
    useState<Employee | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
  }, [employees]);

  const departments = useMemo(() => {
    return [
      "All",
      ...Array.from(new Set(employees.map((employee) => employee.department))),
    ];
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    return employees.filter((employee) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        employee.name.toLowerCase().includes(searchText) ||
        employee.employeeId.toLowerCase().includes(searchText) ||
        employee.designation.toLowerCase().includes(searchText) ||
        employee.phone.includes(searchText);

      const matchesStatus =
        statusFilter === "All" || employee.status === statusFilter;

      const matchesDepartment =
        departmentFilter === "All" ||
        employee.department === departmentFilter;

      return matchesSearch && matchesStatus && matchesDepartment;
    });
  }, [employees, search, statusFilter, departmentFilter]);

  const activeEmployees = employees.filter(
    (employee) => employee.status === "Active"
  ).length;

  const inactiveEmployees = employees.filter(
    (employee) => employee.status === "Inactive"
  ).length;

  const totalSalary = employees
    .filter((employee) => employee.status === "Active")
    .reduce((total, employee) => total + Number(employee.salary || 0), 0);

  const presentToday = employees.filter(
    (employee) => getAttendanceForDate(employee, today()) === "Present"
  ).length;

  const openAddEmployee = () => {
    setEditingEmployee({
      ...emptyEmployee,
      id: Date.now().toString(),
      employeeId: `EMP${String(employees.length + 1).padStart(3, "0")}`,
    });

    setShowEmployeeModal(true);
  };

  const openEditEmployee = (employee: Employee) => {
    setEditingEmployee({
      ...employee,
      attendance: [...employee.attendance],
    });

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

  const handlePhotoChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      setEditingEmployee((previous) => ({
        ...previous,
        photo: String(reader.result),
      }));
    };

    reader.readAsDataURL(file);
  };

  const saveEmployee = (event: React.FormEvent) => {
    event.preventDefault();

    if (!editingEmployee.name.trim()) {
      alert("Please enter employee name.");
      return;
    }

    if (!editingEmployee.employeeId.trim()) {
      alert("Please enter employee ID.");
      return;
    }

    const alreadyExists = employees.some(
      (employee) =>
        employee.employeeId === editingEmployee.employeeId &&
        employee.id !== editingEmployee.id
    );

    if (alreadyExists) {
      alert("Employee ID already exists.");
      return;
    }

    const employeeExists = employees.some(
      (employee) => employee.id === editingEmployee.id
    );

    if (employeeExists) {
      setEmployees((previous) =>
        previous.map((employee) =>
          employee.id === editingEmployee.id
            ? editingEmployee
            : employee
        )
      );
    } else {
      setEmployees((previous) => [
        ...previous,
        editingEmployee,
      ]);
    }

    setShowEmployeeModal(false);
  };

  const confirmDelete = (employee: Employee) => {
    setEmployeeToDelete(employee);
    setShowDeleteConfirm(true);
  };

  const deleteEmployee = () => {
    if (!employeeToDelete) return;

    setEmployees((previous) =>
      previous.filter(
        (employee) => employee.id !== employeeToDelete.id
      )
    );

    setShowDeleteConfirm(false);
    setEmployeeToDelete(null);
  };

  const openAttendance = (employee: Employee) => {
    setSelectedEmployee(employee);
    setAttendanceDate(today());
    setShowAttendanceModal(true);
  };

  const updateAttendance = (status: AttendanceStatus) => {
    if (!selectedEmployee) return;

    setEmployees((previous) =>
      previous.map((employee) => {
        if (employee.id !== selectedEmployee.id) {
          return employee;
        }

        const existingRecord = employee.attendance.find(
          (record) => record.date === attendanceDate
        );

        let updatedAttendance: AttendanceRecord[];

        if (existingRecord) {
          updatedAttendance = employee.attendance.map((record) =>
            record.date === attendanceDate
              ? { ...record, status }
              : record
          );
        } else {
          updatedAttendance = [
            ...employee.attendance,
            {
              date: attendanceDate,
              status,
            },
          ];
        }

        const updatedEmployee = {
          ...employee,
          attendance: updatedAttendance,
        };

        setSelectedEmployee(updatedEmployee);

        return updatedEmployee;
      })
    );
  };

  const removeAttendance = () => {
    if (!selectedEmployee) return;

    setEmployees((previous) =>
      previous.map((employee) => {
        if (employee.id !== selectedEmployee.id) {
          return employee;
        }

        const updatedEmployee = {
          ...employee,
          attendance: employee.attendance.filter(
            (record) => record.date !== attendanceDate
          ),
        };

        setSelectedEmployee(updatedEmployee);

        return updatedEmployee;
      })
    );
  };

  const printEmployees = () => {
    window.print();
  };

  return (
    <div className="employee-page">

      {/* PAGE HEADER */}
      <div className="employee-page-header">
        <div>
          <div className="employee-eyebrow">
            EMPLOYEE MANAGEMENT
          </div>

          <h1>Employee Details</h1>

          <p>
            Manage employee information, salary, attendance and
            employment details.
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

      {/* SUMMARY CARDS */}
      <div className="employee-summary-grid">

        <div className="employee-summary-card">
          <div className="summary-icon purple">
            👥
          </div>

          <div>
            <span>Total Employees</span>
            <strong>{employees.length}</strong>
          </div>
        </div>

        <div className="employee-summary-card">
          <div className="summary-icon green">
            ✓
          </div>

          <div>
            <span>Active Employees</span>
            <strong>{activeEmployees}</strong>
          </div>
        </div>

        <div className="employee-summary-card">
          <div className="summary-icon orange">
            🕘
          </div>

          <div>
            <span>Present Today</span>
            <strong>{presentToday}</strong>
          </div>
        </div>

        <div className="employee-summary-card">
          <div className="summary-icon gold">
            ₹
          </div>

          <div>
            <span>Monthly Salary</span>
            <strong>{formatCurrency(totalSalary)}</strong>
          </div>
        </div>

      </div>

      {/* MAIN CARD */}
      <div className="employee-main-card">

        <div className="employee-card-header">
          <div>
            <div className="small-label">
              EMPLOYEE RECORDS
            </div>

            <h2>Employee Management</h2>

            <p>
              View and manage all employee information.
            </p>
          </div>

          <div className="employee-count">
            {filteredEmployees.length} Employees
          </div>
        </div>

        {/* FILTERS */}
        <div className="employee-filters">

          <div className="employee-search">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search employee..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
          </div>

          <select
            value={departmentFilter}
            onChange={(event) =>
              setDepartmentFilter(event.target.value)
            }
          >
            {departments.map((department) => (
              <option
                key={department}
                value={department}
              >
                {department === "All"
                  ? "All Departments"
                  : department}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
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

              {filteredEmployees.map((employee, index) => {

                const present = getAttendanceCount(
                  employee,
                  "Present"
                );

                const absent = getAttendanceCount(
                  employee,
                  "Absent"
                );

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

                        <strong>
                          {employee.name}
                        </strong>

                        <span>
                          {employee.employeeId}
                        </span>

                      </div>
                    </td>

                    <td>
                      <span className="designation-text">
                        {employee.designation || "-"}
                      </span>
                    </td>

                    <td>
                      {employee.department || "-"}
                    </td>

                    <td>
                      {employee.phone || "-"}
                    </td>

                    <td>
                      <strong className="salary-text">
                        {formatCurrency(employee.salary)}
                      </strong>
                    </td>

                    <td>
                      <button
                        className="attendance-mini"
                        onClick={() =>
                          openAttendance(employee)
                        }
                      >
                        <span className="attendance-present">
                          P {present}
                        </span>

                        <span className="attendance-absent">
                          A {absent}
                        </span>
                      </button>
                    </td>

                    <td>

                      <span
                        className={`employee-status ${
                          employee.status === "Active"
                            ? "active"
                            : "inactive"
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
                          onClick={() =>
                            openAttendance(employee)
                          }
                        >
                          📅
                        </button>

                        <button
                          className="action-button edit"
                          title="Edit"
                          onClick={() =>
                            openEditEmployee(employee)
                          }
                        >
                          ✎
                        </button>

                        <button
                          className="action-button delete"
                          title="Delete"
                          onClick={() =>
                            confirmDelete(employee)
                          }
                        >
                          🗑
                        </button>

                      </div>

                    </td>

                  </tr>
                );
              })}

              {filteredEmployees.length === 0 && (
                <tr>
                  <td
                    colSpan={10}
                    className="empty-table"
                  >
                    <div className="empty-icon">
                      👤
                    </div>

                    <strong>
                      No employees found
                    </strong>

                    <span>
                      Try changing your search or filters.
                    </span>
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

        {/* FOOTER */}
        <div className="employee-table-footer">

          <div>
            Showing{" "}
            <strong>
              {filteredEmployees.length}
            </strong>{" "}
            of{" "}
            <strong>{employees.length}</strong>{" "}
            employees
          </div>

          <div className="employee-footer-right">
            Inactive:{" "}
            <strong>{inactiveEmployees}</strong>
          </div>

        </div>

      </div>

      {/* EMPLOYEE MODAL */}
      {showEmployeeModal && (
        <div
          className="employee-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowEmployeeModal(false);
            }
          }}
        >

          <div className="employee-modal">

            <div className="modal-header">

              <div>
                <div className="small-label">
                  EMPLOYEE INFORMATION
                </div>

                <h2>
                  {employees.some(
                    (employee) =>
                      employee.id === editingEmployee.id
                  )
                    ? "Edit Employee"
                    : "Add Employee"}
                </h2>

                <p>
                  Enter employee details below.
                </p>
              </div>

              <button
                className="modal-close"
                onClick={() =>
                  setShowEmployeeModal(false)
                }
              >
                ×
              </button>

            </div>

            <form onSubmit={saveEmployee}>

              {/* PHOTO */}
              <div className="photo-upload-section">

                <div className="large-profile-photo">

                  {editingEmployee.photo ? (
                    <img
                      src={editingEmployee.photo}
                      alt="Employee"
                    />
                  ) : (
                    <span>
                      {editingEmployee.name
                        ? getInitials(
                            editingEmployee.name
                          )
                        : "👤"}
                    </span>
                  )}

                </div>

                <div className="photo-upload-info">

                  <strong>
                    Employee Photo
                  </strong>

                  <p>
                    Upload JPG, PNG or WEBP image.
                  </p>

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
                  <label>
                    Employee ID *
                  </label>

                  <input
                    value={editingEmployee.employeeId}
                    onChange={(event) =>
                      handleInputChange(
                        "employeeId",
                        event.target.value
                      )
                    }
                    placeholder="EMP001"
                  />
                </div>

                <div className="form-field">
                  <label>
                    Full Name *
                  </label>

                  <input
                    value={editingEmployee.name}
                    onChange={(event) =>
                      handleInputChange(
                        "name",
                        event.target.value
                      )
                    }
                    placeholder="Enter employee name"
                  />
                </div>

                <div className="form-field">
                  <label>
                    Designation
                  </label>

                  <input
                    value={editingEmployee.designation}
                    onChange={(event) =>
                      handleInputChange(
                        "designation",
                        event.target.value
                      )
                    }
                    placeholder="e.g. Goldsmith"
                  />
                </div>

                <div className="form-field">
                  <label>
                    Department
                  </label>

                  <select
                    value={editingEmployee.department}
                    onChange={(event) =>
                      handleInputChange(
                        "department",
                        event.target.value
                      )
                    }
                  >
                    <option value="">
                      Select Department
                    </option>
                    <option value="Manufacturing">
                      Manufacturing
                    </option>
                    <option value="Design">
                      Design
                    </option>
                    <option value="Sales">
                      Sales
                    </option>
                    <option value="Accounts">
                      Accounts
                    </option>
                    <option value="Administration">
                      Administration
                    </option>
                    <option value="HR">
                      HR
                    </option>
                  </select>
                </div>

                <div className="form-field">
                  <label>
                    Phone Number
                  </label>

                  <input
                    value={editingEmployee.phone}
                    onChange={(event) =>
                      handleInputChange(
                        "phone",
                        event.target.value
                      )
                    }
                    placeholder="9876543210"
                  />
                </div>

                <div className="form-field">
                  <label>
                    Email
                  </label>

                  <input
                    type="email"
                    value={editingEmployee.email}
                    onChange={(event) =>
                      handleInputChange(
                        "email",
                        event.target.value
                      )
                    }
                    placeholder="employee@example.com"
                  />
                </div>

                <div className="form-field">
                  <label>
                    Date of Birth
                  </label>

                  <input
                    type="date"
                    value={editingEmployee.dateOfBirth}
                    onChange={(event) =>
                      handleInputChange(
                        "dateOfBirth",
                        event.target.value
                      )
                    }
                  />
                </div>

                <div className="form-field">
                  <label>
                    Gender
                  </label>

                  <select
                    value={editingEmployee.gender}
                    onChange={(event) =>
                      handleInputChange(
                        "gender",
                        event.target.value
                      )
                    }
                  >
                    <option value="">
                      Select Gender
                    </option>
                    <option value="Male">
                      Male
                    </option>
                    <option value="Female">
                      Female
                    </option>
                    <option value="Other">
                      Other
                    </option>
                  </select>
                </div>

                <div className="form-field">
                  <label>
                    Joining Date
                  </label>

                  <input
                    type="date"
                    value={editingEmployee.joiningDate}
                    onChange={(event) =>
                      handleInputChange(
                        "joiningDate",
                        event.target.value
                      )
                    }
                  />
                </div>

                <div className="form-field">
                  <label>
                    Monthly Salary
                  </label>

                  <div className="salary-input">
                    <span>₹</span>

                    <input
                      type="number"
                      min="0"
                      value={editingEmployee.salary}
                      onChange={(event) =>
                        handleInputChange(
                          "salary",
                          Number(event.target.value)
                        )
                      }
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label>
                    Employment Status
                  </label>

                  <select
                    value={editingEmployee.status}
                    onChange={(event) =>
                      handleInputChange(
                        "status",
                        event.target.value as
                          | "Active"
                          | "Inactive"
                      )
                    }
                  >
                    <option value="Active">
                      Active
                    </option>

                    <option value="Inactive">
                      Inactive
                    </option>
                  </select>
                </div>

                <div className="form-field">
                  <label>
                    Emergency Contact
                  </label>

                  <input
                    value={
                      editingEmployee.emergencyContact
                    }
                    onChange={(event) =>
                      handleInputChange(
                        "emergencyContact",
                        event.target.value
                      )
                    }
                    placeholder="Emergency phone"
                  />
                </div>

                <div className="form-field full-width">
                  <label>
                    Address
                  </label>

                  <textarea
                    rows={3}
                    value={editingEmployee.address}
                    onChange={(event) =>
                      handleInputChange(
                        "address",
                        event.target.value
                      )
                    }
                    placeholder="Employee address"
                  />
                </div>

              </div>

              <div className="modal-footer">

                <button
                  type="button"
                  className="cancel-button"
                  onClick={() =>
                    setShowEmployeeModal(false)
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-button"
                >
                  ✓ Save Employee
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
                    {getInitials(
                      selectedEmployee.name
                    )}
                  </div>
                )}

                <div>
                  <div className="small-label">
                    ATTENDANCE
                  </div>

                  <h2>
                    {selectedEmployee.name}
                  </h2>

                  <p>
                    {selectedEmployee.employeeId} ·{" "}
                    {selectedEmployee.designation}
                  </p>
                </div>

              </div>

              <button
                className="modal-close"
                onClick={() =>
                  setShowAttendanceModal(false)
                }
              >
                ×
              </button>

            </div>

            {/* ATTENDANCE SUMMARY */}
            <div className="attendance-summary">

              <div>
                <span>Present</span>
                <strong className="green-text">
                  {getAttendanceCount(
                    selectedEmployee,
                    "Present"
                  )}
                </strong>
              </div>

              <div>
                <span>Absent</span>
                <strong className="red-text">
                  {getAttendanceCount(
                    selectedEmployee,
                    "Absent"
                  )}
                </strong>
              </div>

              <div>
                <span>Leave</span>
                <strong className="orange-text">
                  {getAttendanceCount(
                    selectedEmployee,
                    "Leave"
                  )}
                </strong>
              </div>

              <div>
                <span>Half Day</span>
                <strong>
                  {getAttendanceCount(
                    selectedEmployee,
                    "Half Day"
                  )}
                </strong>
              </div>

            </div>

            <div className="attendance-date-section">

              <label>
                Select Date
              </label>

              <input
                type="date"
                value={attendanceDate}
                onChange={(event) =>
                  setAttendanceDate(
                    event.target.value
                  )
                }
              />

            </div>

            <div className="attendance-current">

              <span>
                Attendance for{" "}
                <strong>
                  {formatDate(attendanceDate)}
                </strong>
              </span>

              <strong>
                {getAttendanceForDate(
                  selectedEmployee,
                  attendanceDate
                ) || "Not Marked"}
              </strong>

            </div>

            <div className="attendance-buttons">

              <button
                className="attendance-status-button present"
                onClick={() =>
                  updateAttendance("Present")
                }
              >
                <span>✓</span>
                Present
              </button>

              <button
                className="attendance-status-button absent"
                onClick={() =>
                  updateAttendance("Absent")
                }
              >
                <span>×</span>
                Absent
              </button>

              <button
                className="attendance-status-button leave"
                onClick={() =>
                  updateAttendance("Leave")
                }
              >
                <span>◷</span>
                Leave
              </button>

              <button
                className="attendance-status-button half"
                onClick={() =>
                  updateAttendance("Half Day")
                }
              >
                <span>½</span>
                Half Day
              </button>

            </div>

            <div className="attendance-history">

              <div className="history-header">
                <strong>
                  Attendance History
                </strong>

                <button
                  onClick={removeAttendance}
                  disabled={
                    !getAttendanceForDate(
                      selectedEmployee,
                      attendanceDate
                    )
                  }
                >
                  Remove selected
                </button>
              </div>

              {selectedEmployee.attendance.length ===
                0 ? (
                <div className="no-attendance">
                  No attendance records yet.
                </div>
              ) : (
                <div className="attendance-history-list">

                  {[...selectedEmployee.attendance]
                    .sort((a, b) =>
                      b.date.localeCompare(a.date)
                    )
                    .slice(0, 10)
                    .map((record) => (
                      <div
                        className="attendance-history-row"
                        key={record.date}
                      >
                        <span>
                          {formatDate(record.date)}
                        </span>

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

            <div className="delete-icon">
              🗑
            </div>

            <h2>
              Delete Employee?
            </h2>

            <p>
              Are you sure you want to delete{" "}
              <strong>
                {employeeToDelete.name}
              </strong>
              ?
            </p>

            <div className="delete-actions">

              <button
                className="cancel-button"
                onClick={() =>
                  setShowDeleteConfirm(false)
                }
              >
                Cancel
              </button>

              <button
                className="delete-confirm-button"
                onClick={deleteEmployee}
              >
                Delete Employee
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
};

export default Employees;