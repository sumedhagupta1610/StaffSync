
import { useCallback, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Leaves.css";

const API_URL = "http://localhost:5000/api/leaves";

function Leaves() {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("staffsyncUser") || "null");
    const token = localStorage.getItem("staffsyncToken");

    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    const [formData, setFormData] = useState({
        leaveType: "Casual Leave",
        startDate: "",
        endDate: "",
        reason: ""
    });

    const isReviewer = ["hr", "manager"].includes(user?.role);
    const isEmployee = ["employee", "manager"].includes(user?.role);

    const headers = {
        Authorization: `Bearer ${token}`
    };

    const fetchLeaves = useCallback(async () => {
        if (!token || !user) return;

        try {
            setLoading(true);
            setError("");

            const endpoint = isReviewer ? "/all" : "/my";

            const response = await axios.get(
                `${API_URL}${endpoint}`,
                { headers }
            );

            setLeaves(response.data.leaves || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load leave requests."
            );
        } finally {
            setLoading(false);
        }
    }, [token, user?.role]);

    useEffect(() => {
        if (token && user) {
            fetchLeaves();
        }
    }, [fetchLeaves]);

    if (!token || !user) {
        return <Navigate to="/login" replace />;
    }

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleApplyLeave = async (e) => {
        e.preventDefault();

        try {
            setSubmitting(true);
            setError("");
            setSuccess("");

            await axios.post(
                `${API_URL}/apply`,
                formData,
                { headers }
            );

            setSuccess("Leave application submitted successfully!");

            setFormData({
                leaveType: "Casual Leave",
                startDate: "",
                endDate: "",
                reason: ""
            });

            await fetchLeaves();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to submit leave application."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleCancelLeave = async (id) => {
        if (!window.confirm("Are you sure you want to cancel this leave request?")) {
            return;
        }

        try {
            setError("");
            setSuccess("");

            await axios.delete(`${API_URL}/${id}`, { headers });

            setSuccess("Leave request cancelled successfully.");
            await fetchLeaves();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to cancel leave request."
            );
        }
    };

    const handleReviewLeave = async (id, status) => {
        const reviewComment = window.prompt(
            `Enter a comment for ${status.toLowerCase()} (optional):`
        );

        if (reviewComment === null) return;

        try {
            setError("");
            setSuccess("");

            await axios.patch(
                `${API_URL}/${id}/status`,
                { status, reviewComment },
                { headers }
            );

            setSuccess(`Leave ${status.toLowerCase()} successfully.`);
            await fetchLeaves();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update leave status."
            );
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("staffsyncToken");
        localStorage.removeItem("staffsyncUser");
        navigate("/login");
    };

    const filteredLeaves = leaves.filter((leave) => {
        return statusFilter === "All" || leave.status === statusFilter;
    });

    const getStatusClass = (status) => {
        if (status === "Approved") return "approved";
        if (status === "Rejected") return "rejected";
        return "pending";
    };

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const pendingCount = leaves.filter(
        (leave) => leave.status === "Pending"
    ).length;

    const approvedCount = leaves.filter(
        (leave) => leave.status === "Approved"
    ).length;

    const rejectedCount = leaves.filter(
        (leave) => leave.status === "Rejected"
    ).length;

    return (
        <div className="leaves-page">

            <aside className="leaves-sidebar">

                <div className="leaves-brand">
                    <div className="leaves-brand-icon">S</div>
                    <span>StaffSync</span>
                </div>

                <div className="leaves-sidebar-heading">
                    MAIN MENU
                </div>

                <nav className="leaves-sidebar-menu">

                    <button onClick={() => navigate("/dashboard")}>
                        <span>▦</span> Dashboard
                    </button>

                    {user.role === "hr" && (
                        <button onClick={() => navigate("/employees")}>
                            <span>♙</span> Employees
                        </button>
                    )}

                    <button onClick={() => navigate("/attendance")}>
                        <span>◷</span> Attendance
                    </button>

                    <button className="active">
                        <span>▤</span> Leave Management
                    </button>

                    {user.role === "hr" && (
                        <button onClick={() => navigate("/recycle-bin")}>
                            <span>♲</span> Recycle Bin
                        </button>
                    )}

                    <button onClick={() => navigate("/announcements")}>
                        <span>◉</span> Announcements
                    </button>

                    <button onClick={() => navigate("/training")}>
                        <span>▣</span> Training
                    </button>

                    {user.role === "hr" && (
                        <button onClick={() => navigate("/reports")}>
                            <span>▥</span> Reports
                        </button>
                    )}

                </nav>

                <div className="leaves-sidebar-bottom">

                    <div className="leaves-user-info">
                        <div className="leaves-avatar">
                            {user.name?.charAt(0).toUpperCase()}
                        </div>

                        <div>
                            <strong>{user.name}</strong>
                            <small>{user.role}</small>
                        </div>
                    </div>

                    <button
                        className="leaves-logout"
                        onClick={handleLogout}
                    >
                        ↪ Logout
                    </button>

                </div>
            </aside>

            <main className="leaves-main">

                <header className="leaves-header">
                    <div>
                        <h1>Leave Management</h1>
                        <p>Manage and track your leave requests</p>
                    </div>

                    <div className="leaves-header-user">
                        <div className="leaves-avatar">
                            {user.name?.charAt(0).toUpperCase()}
                        </div>

                        <span>{user.name}</span>
                    </div>
                </header>

                <div className="leaves-content">

                    {error && (
                        <div className="leaves-alert error">
                            {error}
                            <button onClick={() => setError("")}>×</button>
                        </div>
                    )}

                    {success && (
                        <div className="leaves-alert success">
                            {success}
                            <button onClick={() => setSuccess("")}>×</button>
                        </div>
                    )}

                    <section className="leave-stats">

                        <div className="leave-stat-card">
                            <div className="leave-stat-icon total">▤</div>
                            <div>
                                <p>Total Requests</p>
                                <h2>{leaves.length}</h2>
                            </div>
                        </div>

                        <div className="leave-stat-card">
                            <div className="leave-stat-icon pending">◷</div>
                            <div>
                                <p>Pending</p>
                                <h2>{pendingCount}</h2>
                            </div>
                        </div>

                        <div className="leave-stat-card">
                            <div className="leave-stat-icon approved">✓</div>
                            <div>
                                <p>Approved</p>
                                <h2>{approvedCount}</h2>
                            </div>
                        </div>

                        <div className="leave-stat-card">
                            <div className="leave-stat-icon rejected">×</div>
                            <div>
                                <p>Rejected</p>
                                <h2>{rejectedCount}</h2>
                            </div>
                        </div>

                    </section>

                    {isEmployee && (
                        <section className="leave-form-card">

                            <div className="leave-section-heading">
                                <div>
                                    <h2>Apply for Leave</h2>
                                    <p>Submit a new leave application</p>
                                </div>
                            </div>

                            <form onSubmit={handleApplyLeave}>

                                <div className="leave-form-grid">

                                    <div className="leave-form-group">
                                        <label>Leave Type</label>

                                        <select
                                            name="leaveType"
                                            value={formData.leaveType}
                                            onChange={handleInputChange}
                                            required
                                        >
                                            <option>Casual Leave</option>
                                            <option>Sick Leave</option>
                                            <option>Earned Leave</option>
                                            <option>Unpaid Leave</option>
                                            <option>Other</option>
                                        </select>
                                    </div>

                                    <div className="leave-form-group">
                                        <label>Start Date</label>

                                        <input
                                            type="date"
                                            name="startDate"
                                            value={formData.startDate}
                                            min={new Date().toLocaleDateString("en-CA")}
                                            onChange={handleInputChange}
                                            required
                                        />
                                    </div>

                                    <div className="leave-form-group">
                                        <label>End Date</label>

                                        <input
                                            type="date"
                                            name="endDate"
                                            value={formData.endDate}
                                            min={
                                                formData.startDate ||
                                                new Date().toLocaleDateString("en-CA")
                                            }
                                            onChange={handleInputChange}
                                            required
                                        />
                                    </div>

                                    <div className="leave-form-group full-width">
                                        <label>Reason for Leave</label>

                                        <textarea
                                            name="reason"
                                            value={formData.reason}
                                            onChange={handleInputChange}
                                            placeholder="Explain why you need leave..."
                                            rows="3"
                                            required
                                        />
                                    </div>

                                </div>

                                <button
                                    type="submit"
                                    className="leave-submit-btn"
                                    disabled={submitting}
                                >
                                    {submitting
                                        ? "Submitting..."
                                        : "+ Submit Leave Request"}
                                </button>

                            </form>
                        </section>
                    )}

                    <section className="leave-table-card">

                        <div className="leave-section-heading leave-table-heading">

                            <div>
                                <h2>
                                    {isReviewer
                                        ? "Leave Requests"
                                        : "My Leave History"}
                                </h2>

                                <p>
                                    {isReviewer
                                        ? "Review and manage employee leave applications"
                                        : "Track your submitted leave applications"}
                                </p>
                            </div>

                            <select
                                className="leave-filter"
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="All">All Status</option>
                                <option value="Pending">Pending</option>
                                <option value="Approved">Approved</option>
                                <option value="Rejected">Rejected</option>
                            </select>

                        </div>

                        {loading ? (
                            <div className="leave-empty-state">
                                Loading leave requests...
                            </div>
                        ) : filteredLeaves.length === 0 ? (
                            <div className="leave-empty-state">
                                <div>▤</div>
                                <h3>No Leave Requests Found</h3>
                                <p>
                                    There are no leave applications to display.
                                </p>
                            </div>
                        ) : (

                            <div className="leave-table-wrapper">

                                <table className="leave-table">

                                    <thead>
                                        <tr>
                                            {isReviewer && <th>Employee</th>}
                                            <th>Leave Type</th>
                                            <th>From</th>
                                            <th>To</th>
                                            <th>Days</th>
                                            <th>Reason</th>
                                            <th>Status</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filteredLeaves.map((leave) => (
                                            <tr key={leave._id}>

                                                {isReviewer && (
                                                    <td>
                                                        <strong>
                                                            {leave.user?.name || "Unknown"}
                                                        </strong>

                                                        <small className="leave-employee-email">
                                                            {leave.user?.email || ""}
                                                        </small>
                                                    </td>
                                                )}

                                                <td>{leave.leaveType}</td>
                                                <td>{formatDate(leave.startDate)}</td>
                                                <td>{formatDate(leave.endDate)}</td>
                                                <td>{leave.totalDays}</td>

                                                <td className="leave-reason">
                                                    {leave.reason}
                                                </td>

                                                <td>
                                                    <span
                                                        className={`leave-status ${getStatusClass(leave.status)}`}
                                                    >
                                                        {leave.status}
                                                    </span>
                                                </td>

                                                <td>
                                                    {isReviewer &&
                                                    leave.status === "Pending" ? (
                                                        <div className="leave-action-buttons">

                                                            <button
                                                                className="leave-approve-btn"
                                                                onClick={() =>
                                                                    handleReviewLeave(
                                                                        leave._id,
                                                                        "Approved"
                                                                    )
                                                                }
                                                            >
                                                                Approve
                                                            </button>

                                                            <button
                                                                className="leave-reject-btn"
                                                                onClick={() =>
                                                                    handleReviewLeave(
                                                                        leave._id,
                                                                        "Rejected"
                                                                    )
                                                                }
                                                            >
                                                                Reject
                                                            </button>

                                                        </div>
                                                    ) : !isReviewer &&
                                                      leave.status === "Pending" ? (
                                                        <button
                                                            className="leave-cancel-btn"
                                                            onClick={() =>
                                                                handleCancelLeave(leave._id)
                                                            }
                                                        >
                                                            Cancel
                                                        </button>
                                                    ) : (
                                                        <span className="leave-no-action">
                                                            —
                                                        </span>
                                                    )}
                                                </td>

                                            </tr>
                                        ))}
                                    </tbody>

                                </table>

                            </div>
                        )}

                    </section>

                </div>
            </main>
        </div>
    );
}

export default Leaves;
