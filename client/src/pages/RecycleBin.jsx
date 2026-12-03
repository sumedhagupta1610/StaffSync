
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, Navigate } from "react-router-dom";
import "./RecycleBin.css";

function RecycleBin() {
    const navigate = useNavigate();

    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [modalAction, setModalAction] = useState(null);
    const [processing, setProcessing] = useState(false);

    const token = localStorage.getItem("staffsyncToken");
    const user = JSON.parse(localStorage.getItem("staffsyncUser") || "null");

    const fetchRecycleBin = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await axios.get(
                "http://localhost:5000/api/employees/recycle-bin",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setEmployees(response.data.employees || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load Recycle Bin."
            );
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if (token && user?.role === "hr") {
            fetchRecycleBin();
        }
    }, [fetchRecycleBin, token, user?.role]);

    const getDaysLeft = (deletedAt) => {
        if (!deletedAt) return 0;

        const expiryDate =
            new Date(deletedAt).getTime() +
            30 * 24 * 60 * 60 * 1000;

        return Math.max(
            0,
            Math.ceil(
                (expiryDate - Date.now()) / (24 * 60 * 60 * 1000)
            )
        );
    };

    const openActionModal = (employee, action) => {
        setSelectedEmployee(employee);
        setModalAction(action);
        setError("");
        setSuccess("");
    };

    const closeActionModal = () => {
        if (processing) return;

        setSelectedEmployee(null);
        setModalAction(null);
    };

    const confirmAction = async () => {
        if (!selectedEmployee || !modalAction || processing) return;

        try {
            setProcessing(true);
            setError("");
            setSuccess("");

            let response;

            if (modalAction === "restore") {
                response = await axios.patch(
                    `http://localhost:5000/api/employees/${selectedEmployee._id}/restore`,
                    {},
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );
            } else {
                response = await axios.delete(
                    `http://localhost:5000/api/employees/${selectedEmployee._id}/permanent`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );
            }

            setSuccess(
                response.data.message ||
                (modalAction === "restore"
                    ? "Employee restored successfully."
                    : "Employee permanently deleted.")
            );

            setSelectedEmployee(null);
            setModalAction(null);

            await fetchRecycleBin();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                (modalAction === "restore"
                    ? "Unable to restore employee."
                    : "Unable to permanently delete employee.")
            );
        } finally {
            setProcessing(false);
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
        padding: "13px 14px",
        marginBottom: "7px",
        border: "none",
        borderRadius: "9px",
        background: "transparent",
        color: "#68748b",
        fontFamily: "'DM Sans', sans-serif",
        fontSize: "14px",
        fontWeight: 500,
        textAlign: "left",
        cursor: "pointer",
        transition: "0.2s",
        boxSizing: "border-box"
    };

    const activeButtonStyle = {
        ...sidebarButtonStyle,
        background: "#edf1ff",
        color: "#4263eb",
        fontWeight: 700
    };

    if (!token || !user) {
        return <Navigate to="/login" replace />;
    }

    if (user.role !== "hr") {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <div className="recycle-page">
            <aside className="sidebar">
                <div className="dashboard-brand">
                    <span className="brand-icon">S</span>
                    StaffSync
                </div>

                <div className="sidebar-menu">
                    <p className="menu-label">MAIN MENU</p>

                    <button
                        type="button"
                        style={sidebarButtonStyle}
                        className="menu-item"
                        onClick={() => navigate("/dashboard")}
                    >
                        ▦ Dashboard
                    </button>

                    <button
                        type="button"
                        style={sidebarButtonStyle}
                        className="menu-item"
                        onClick={() => navigate("/employees")}
                    >
                        ♙ Employees
                    </button>

                    <button
                        type="button"
                        style={sidebarButtonStyle}
                        className="menu-item"
                        onClick={() => navigate("/attendance")}
                    >
                        ◷ Attendance
                    </button>

                    <button
                        type="button"
                        style={sidebarButtonStyle}
                        className="menu-item"
                        onClick={() => alert("Leave Management is coming soon!")}
                    >
                        ▤ Leave Management
                    </button>

                    <button
                        type="button"
                        style={sidebarButtonStyle}
                        className="menu-item"
                        onClick={() => alert("Announcements are coming soon!")}
                    >
                        ◈ Announcements
                    </button>

                    <button
                        type="button"
                        style={sidebarButtonStyle}
                        className="menu-item"
                        onClick={() => alert("Training module is coming soon!")}
                    >
                        ▣ Training
                    </button>

                    <button
                        type="button"
                        style={sidebarButtonStyle}
                        className="menu-item"
                        onClick={() => alert("Reports & Analytics are coming soon!")}
                    >
                        ▥ Reports & Analytics
                    </button>

                    <button
                        type="button"
                        style={activeButtonStyle}
                        className="menu-item active"
                        onClick={() => navigate("/recycle-bin")}
                    >
                        ♻ Recycle Bin
                    </button>
                </div>

                <button
                    className="sidebar-logout"
                    onClick={handleLogout}
                >
                    ↪ Logout
                </button>
            </aside>

            <main className="recycle-main">
                <header className="recycle-header">
                    <div>
                        <h1>Recycle Bin</h1>
                        <p>Manage deactivated employee accounts.</p>
                    </div>

                    <button
                        className="recycle-back-btn"
                        onClick={() => navigate("/employees")}
                    >
                        ← Back to Employees
                    </button>
                </header>

                <section className="recycle-info">
                    <div className="recycle-info-icon">♻</div>
                    <div>
                        <h3>30-Day Retention Policy</h3>
                        <p>
                            Deactivated employees are retained here for 30 days.
                            You can restore them before expiry or permanently
                            delete them manually.
                        </p>
                    </div>
                </section>

                {success && (
                    <p className="recycle-success">{success}</p>
                )}

                {error && (
                    <p className="recycle-error">{error}</p>
                )}

                <section className="recycle-table-section">
                    <div className="recycle-table-heading">
                        <div>
                            <h2>Deleted Employees</h2>
                            <p>
                                {employees.length} employees in Recycle Bin
                            </p>
                        </div>

                        <button
                            className="recycle-refresh-btn"
                            onClick={fetchRecycleBin}
                            disabled={loading}
                        >
                            ↻ Refresh
                        </button>
                    </div>

                    {loading ? (
                        <p className="recycle-message">
                            Loading Recycle Bin...
                        </p>
                    ) : employees.length === 0 ? (
                        <div className="recycle-empty">
                            <div>♻</div>
                            <h3>Recycle Bin is empty</h3>
                            <p>
                                Deactivated employees will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="recycle-table-wrapper">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Employee</th>
                                        <th>Email</th>
                                        <th>Department</th>
                                        <th>Deleted On</th>
                                        <th>Days Left</th>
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
                                            <td>{employee.department || "—"}</td>
                                            <td>
                                                {employee.deletedAt
                                                    ? new Date(employee.deletedAt).toLocaleDateString()
                                                    : "—"}
                                            </td>
                                            <td>
                                                <span className="recycle-days">
                                                    {employee.deletedAt
                                                        ? `${getDaysLeft(employee.deletedAt)} days`
                                                        : "—"}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="recycle-actions">
                                                    <button
                                                        className="restore-btn"
                                                        onClick={() => openActionModal(employee, "restore")}
                                                    >
                                                        Restore
                                                    </button>

                                                    <button
                                                        className="permanent-delete-btn"
                                                        onClick={() => openActionModal(employee, "delete")}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </main>

            {selectedEmployee && modalAction && (
                <div
                    className="recycle-modal-overlay"
                    onClick={closeActionModal}
                >
                    <div
                        className={`recycle-confirm-modal ${
                            modalAction === "delete" ? "delete-modal" : "restore-modal"
                        }`}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="recycle-modal-icon">
                            {modalAction === "restore" ? "↶" : "!"}
                        </div>

                        <h2>
                            {modalAction === "restore"
                                ? "Restore Employee?"
                                : "Permanently Delete?"}
                        </h2>

                        <p className="recycle-modal-description">
                            {modalAction === "restore"
                                ? "Are you sure you want to restore this employee account?"
                                : "This action is permanent. The employee account and its data will be deleted and cannot be recovered."}
                        </p>

                        <div className="recycle-employee-details">
                            <strong>{selectedEmployee.name}</strong>
                            <span>{selectedEmployee.email}</span>
                            <span>
                                {selectedEmployee.department || "No department assigned"}
                            </span>
                        </div>

                        {modalAction === "restore" ? (
                            <div className="recycle-modal-note restore-note">
                                This employee will be moved back to the active Employees list.
                            </div>
                        ) : (
                            <div className="recycle-modal-note delete-note">
                                Warning: You will not be able to restore this employee after deletion.
                            </div>
                        )}

                        <div className="recycle-modal-actions">
                            <button
                                className="recycle-cancel-btn"
                                onClick={closeActionModal}
                                disabled={processing}
                            >
                                Cancel
                            </button>

                            <button
                                className={`recycle-confirm-btn ${
                                    modalAction === "delete" ? "danger-confirm-btn" : "restore-confirm-btn"
                                }`}
                                onClick={confirmAction}
                                disabled={processing}
                            >
                                {processing
                                    ? "Please wait..."
                                    : modalAction === "restore"
                                        ? "Yes, Restore"
                                        : "Yes, Delete Permanently"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default RecycleBin;
