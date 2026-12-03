
import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Reports.css";

function Reports() {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("staffsyncUser") || "null");
    const token = localStorage.getItem("staffsyncToken");

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchReports = async () => {
            try {
                const response = await axios.get(
                    "http://localhost:5000/api/reports/summary",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );
                setData(response.data);
            } catch (err) {
                setError(err.response?.data?.message || "Unable to load reports.");
            } finally {
                setLoading(false);
            }
        };

        if (token && user?.role === "hr") fetchReports();
    }, [token, user?.role]);

    if (!user || !token) return <Navigate to="/login" replace />;
    if (user.role !== "hr") return <Navigate to="/dashboard" replace />;

    const logout = () => {
        localStorage.removeItem("staffsyncToken");
        localStorage.removeItem("staffsyncUser");
        navigate("/login");
    };

    const summary = data?.summary;

    const cards = summary ? [
        ["Active Employees", summary.employees],
        ["Active Managers", summary.managers],
        ["Present Today", summary.present],
        ["Absent Today", summary.absent],
        ["Half Day", summary.halfDay],
        ["Pending Leaves", summary.pendingLeaves],
        ["Approved Leaves", summary.approvedLeaves],
        ["Rejected Leaves", summary.rejectedLeaves]
    ] : [];

    return (
        <div className="reports-page">
            <nav className="reports-navbar">
                <h2>StaffSync</h2>
                <div>
                    <button onClick={() => navigate("/dashboard")}>Dashboard</button>
                    <button onClick={() => navigate("/employees")}>Employees</button>
                    <button onClick={() => navigate("/attendance")}>Attendance</button>
                    <button onClick={() => navigate("/leaves")}>Leave Management</button>
                    <button onClick={() => navigate("/announcements")}>Announcements</button>
                    <button onClick={() => navigate("/training")}>Training</button>
                    <button className="reports-active">Reports</button>
                    <button onClick={() => navigate("/recycle-bin")}>Recycle Bin</button>
                    <button className="reports-logout" onClick={logout}>Logout</button>
                </div>
            </nav>

            <main className="reports-container">
                <h1>Reports & Analytics</h1>
                <p className="reports-subtitle">
                    Overview of employee, attendance and leave statistics.
                </p>

                {loading && <p>Loading reports...</p>}
                {error && <p className="reports-error">{error}</p>}

                {summary && (
                    <>
                        <h2>Organization Overview</h2>
                        <div className="reports-grid">
                            {cards.map(([label, value]) => (
                                <div className="report-card" key={label}>
                                    <h3>{value}</h3>
                                    <p>{label}</p>
                                </div>
                            ))}
                        </div>

                        <section className="reports-section">
                            <h2>Today's Attendance</h2>
                            <p className="reports-subtitle">
                                {new Date().toLocaleDateString()}
                            </p>

                            {data.attendance.length === 0 ? (
                                <p>No attendance records found for today.</p>
                            ) : (
                                <div className="reports-table-wrapper">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Employee</th>
                                                <th>Email</th>
                                                <th>Check In</th>
                                                <th>Check Out</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {data.attendance.map(item => (
                                                <tr key={item._id}>
                                                    <td>{item.user?.name || "User unavailable"}</td>
                                                    <td>{item.user?.email || "-"}</td>
                                                    <td>
                                                        {item.checkIn
                                                            ? new Date(item.checkIn).toLocaleTimeString()
                                                            : "-"}
                                                    </td>
                                                    <td>
                                                        {item.checkOut
                                                            ? new Date(item.checkOut).toLocaleTimeString()
                                                            : "-"}
                                                    </td>
                                                    <td>{item.status}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>

                        <section className="reports-section">
                            <h2>Recent Leave Requests</h2>

                            {data.recentLeaves.length === 0 ? (
                                <p>No leave requests found.</p>
                            ) : (
                                <div className="reports-table-wrapper">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Employee</th>
                                                <th>Leave Type</th>
                                                <th>Start Date</th>
                                                <th>End Date</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {data.recentLeaves.map(item => (
                                                <tr key={item._id}>
                                                    <td>{item.user?.name || "User unavailable"}</td>
                                                    <td>{item.leaveType}</td>
                                                    <td>{new Date(item.startDate).toLocaleDateString()}</td>
                                                    <td>{new Date(item.endDate).toLocaleDateString()}</td>
                                                    <td>{item.status}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    </>
                )}
            </main>
        </div>
    );
}

export default Reports;
