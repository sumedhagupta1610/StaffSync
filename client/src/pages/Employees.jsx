
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, Navigate } from "react-router-dom";
import "./Employees.css";

function Employees() {
    const navigate = useNavigate();

    const [employees, setEmployees] = useState([]);
    const [totalEmployees, setTotalEmployees] = useState(0);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deactivatingId, setDeactivatingId] = useState(null);
    const [showDeactivateModal, setShowDeactivateModal] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        department: "",
        designation: ""
    });

    const token = localStorage.getItem("staffsyncToken");
    const user = JSON.parse(
        localStorage.getItem("staffsyncUser") || "null"
    );

    const fetchEmployees = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await axios.get(
                "http://localhost:5000/api/employees",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    params: { search }
                }
            );

            setEmployees(response.data.employees || []);
            setTotalEmployees(response.data.totalEmployees || 0);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to fetch employees."
            );
        } finally {
            setLoading(false);
        }
    }, [search, token]);

    useEffect(() => {
        fetchEmployees();
    }, [fetchEmployees]);

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleAddEmployee = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            await axios.post(
                "http://localhost:5000/api/auth/create-user",
                {
                    ...formData,
                    role: "employee"
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setSuccess("Employee account created successfully!");

            setFormData({
                name: "",
                email: "",
                password: "",
                department: "",
                designation: ""
            });

            setShowForm(false);
            await fetchEmployees();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create employee account."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDeactivate = (employee) => {
        setError("");
        setSuccess("");
        setSelectedEmployee(employee);
        setShowDeactivateModal(true);
    };

    const closeDeactivateModal = () => {
        if (deactivatingId) return;

        setShowDeactivateModal(false);
        setSelectedEmployee(null);
    };

    const confirmDeactivate = async () => {
        if (!selectedEmployee) return;

        try {
            setDeactivatingId(selectedEmployee._id);
            setError("");
            setSuccess("");

            const response = await axios.delete(
                `http://localhost:5000/api/employees/${selectedEmployee._id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setSuccess(
                response.data.message ||
                `${selectedEmployee.name} moved to Recycle Bin successfully.`
            );

            setShowDeactivateModal(false);
            setSelectedEmployee(null);

            await fetchEmployees();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to deactivate employee."
            );
        } finally {
            setDeactivatingId(null);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("staffsyncToken");
        localStorage.removeItem("staffsyncUser");
        navigate("/login");
    };

    const sidebarButtonStyle = {
        display: "block",
        width: "100%",
        border: "none",
        background: "transparent",
        fontFamily: "inherit",
        textAlign: "left",
        cursor: "pointer"
    };

    if (!token || !user) {
        return <Navigate to="/login" replace />;
    }

    if (user.role !== "hr") {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <div className="employees-page">
            <aside className="sidebar">
                <div className="dashboard-brand">
                    <span className="brand-icon">S</span>
                    StaffSync
                </div>

                <div className="sidebar-menu">
                    <p className="menu-label">MAIN MENU</p>

                    <button
                        type="button"
                        className="menu-item"
                        style={sidebarButtonStyle}
                        onClick={() => navigate("/dashboard")}
                    >
                        ▦ Dashboard
                    </button>

                    <button
                        type="button"
                        className="menu-item active"
                        style={sidebarButtonStyle}
                        onClick={() => navigate("/employees")}
                    >
                        ♙ Employees
                    </button>

                    <button
                        type="button"
                        className="menu-item"
                        style={sidebarButtonStyle}
                        onClick={() => navigate("/attendance")}
                    >
                        ◷ Attendance
                    </button>

                    <button
                        type="button"
                        className="menu-item"
                        style={sidebarButtonStyle}
                        onClick={() => alert("Leave Management is coming soon!")}
                    >
                        ▤ Leave Management
                    </button>

                    <button
                        type="button"
                        className="menu-item"
                        style={sidebarButtonStyle}
                        onClick={() => alert("Announcements are coming soon!")}
                    >
                        ◈ Announcements
                    </button>

                    <button
                        type="button"
                        className="menu-item"
                        style={sidebarButtonStyle}
                        onClick={() => alert("Training module is coming soon!")}
                    >
                        ▣ Training
                    </button>

                    <button
                        type="button"
                        className="menu-item"
                        style={sidebarButtonStyle}
                        onClick={() => alert("Reports & Analytics are coming soon!")}
                    >
                        ▥ Reports & Analytics
                    </button>

                    <button
                        type="button"
                        className="menu-item"
                        style={sidebarButtonStyle}
                        onClick={() => navigate("/recycle-bin")}
                    >
                        ♻ Recycle Bin
                    </button>
                </div>

                <button
                    type="button"
                    className="sidebar-logout"
                    onClick={handleLogout}
                >
                    ↪ Logout
                </button>
            </aside>

            <main className="employees-main">
                <header className="employees-header">
                    <div>
                        <h1>Employee Management</h1>
                        <p>Manage and organize your workforce.</p>
                    </div>

                    <button
                        className="add-employee-btn"
                        onClick={() => {
                            setError("");
                            setSuccess("");
                            setShowForm(true);
                        }}
                    >
                        + Add Employee
                    </button>
                </header>

                {success && (
                    <p className="employee-success">{success}</p>
                )}

                {error && (
                    <p className="employee-error">{error}</p>
                )}

                <section className="employee-summary">
                    <div>
                        <span>Total Employees</span>
                        <h2>{totalEmployees}</h2>
                        <small>Registered employee accounts</small>
                    </div>

                    <div className="summary-icon">♙</div>
                </section>

                <section className="employee-table-section">
                    <div className="employee-table-heading">
                        <div>
                            <h2>All Employees</h2>
                            <p>View and manage employee records.</p>
                        </div>

                        <input
                            type="text"
                            placeholder="Search employees..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    {loading ? (
                        <p className="employee-message">
                            Loading employees...
                        </p>
                    ) : employees.length === 0 ? (
                        <div className="employee-empty">
                            <div>♙</div>
                            <h3>No employees found</h3>
                            <p>
                                Add employee accounts to see them listed here.
                            </p>
                        </div>
                    ) : (
                        <div className="employee-table-wrapper">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Employee</th>
                                        <th>Email</th>
                                        <th>Department</th>
                                        <th>Designation</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {employees.map((employee) => (
                                        <tr key={employee._id}>
                                            <td>
                                                <strong>{employee.name}</strong>
                                            </td>

                                            <td>{employee.email}</td>

                                            <td>
                                                {employee.department || "—"}
                                            </td>

                                            <td>
                                                {employee.designation || "—"}
                                            </td>

                                            <td>
                                                <span
                                                    className={
                                                        employee.isActive
                                                            ? "employee-status active"
                                                            : "employee-status inactive"
                                                    }
                                                >
                                                    {employee.isActive
                                                        ? "Active"
                                                        : "Inactive"}
                                                </span>
                                            </td>

                                            <td>
                                                <button
                                                    type="button"
                                                    className="deactivate-employee-btn"
                                                    disabled={!employee.isActive}
                                                    onClick={() =>
                                                        handleDeactivate(employee)
                                                    }
                                                >
                                                    {employee.isActive
                                                        ? "Deactivate"
                                                        : "Inactive"}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                {/* Deactivation Modal */}

                {showDeactivateModal && selectedEmployee && (
                    <div
                        className="deactivate-modal-overlay"
                        onClick={closeDeactivateModal}
                    >
                        <div
                            className="deactivate-modal"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="deactivate-modal-icon">
                                !
                            </div>

                            <h2>Deactivate Employee?</h2>

                            <p className="deactivate-modal-description">
                                Are you sure you want to deactivate this employee?
                            </p>

                            <div className="deactivate-employee-details">
                                <strong>{selectedEmployee.name}</strong>

                                <span>{selectedEmployee.email}</span>

                                <span>
                                    {selectedEmployee.department ||
                                        "No department specified"}
                                </span>
                            </div>

                            <div className="deactivate-warning">
                                This employee's account will be disabled and
                                moved to the Recycle Bin. You can restore
                                the account within 30 days.
                            </div>

                            <div className="deactivate-modal-actions">
                                <button
                                    className="cancel-deactivate-btn"
                                    onClick={closeDeactivateModal}
                                    disabled={deactivatingId !== null}
                                >
                                    Cancel
                                </button>

                                <button
                                    className="confirm-deactivate-btn"
                                    onClick={confirmDeactivate}
                                    disabled={deactivatingId !== null}
                                >
                                    {deactivatingId === selectedEmployee._id
                                        ? "Deactivating..."
                                        : "Yes, Deactivate"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Add Employee Modal */}

                {showForm && (
                    <div className="employee-modal-overlay">
                        <div className="employee-modal">
                            <div className="employee-modal-header">
                                <div>
                                    <h2>Add New Employee</h2>
                                    <p>Create a new employee account.</p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                >
                                    ×
                                </button>
                            </div>

                            <form onSubmit={handleAddEmployee}>
                                <div className="employee-form-group">
                                    <label>Full Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        placeholder="Enter employee name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>

                                <div className="employee-form-group">
                                    <label>Email Address</label>
                                    <input
                                        type="email"
                                        name="email"
                                        placeholder="Enter employee email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>

                                <div className="employee-form-group">
                                    <label>Temporary Password</label>
                                    <input
                                        type="password"
                                        name="password"
                                        placeholder="Create a temporary password"
                                        value={formData.password}
                                        onChange={handleInputChange}
                                        minLength="6"
                                        required
                                    />
                                </div>

                                <div className="employee-form-group">
                                    <label>Department</label>
                                    <input
                                        type="text"
                                        name="department"
                                        placeholder="e.g. Computer Science"
                                        value={formData.department}
                                        onChange={handleInputChange}
                                    />
                                </div>

                                <div className="employee-form-group">
                                    <label>Designation</label>
                                    <input
                                        type="text"
                                        name="designation"
                                        placeholder="e.g. Software Developer"
                                        value={formData.designation}
                                        onChange={handleInputChange}
                                    />
                                </div>

                                <div className="employee-form-actions">
                                    <button
                                        type="button"
                                        className="cancel-employee-btn"
                                        onClick={() => setShowForm(false)}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="save-employee-btn"
                                        disabled={saving}
                                    >
                                        {saving
                                            ? "Creating..."
                                            : "Create Employee"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default Employees;
