
import { useCallback, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Attendance.css";

const API_URL = "http://localhost:5000/api/attendance";

function Attendance() {
    const navigate = useNavigate();

    const user = JSON.parse(
        localStorage.getItem("staffsyncUser") || "null"
    );

    const token = localStorage.getItem("staffsyncToken");

    const [attendance, setAttendance] = useState([]);
    const [todayAttendance, setTodayAttendance] = useState(null);
    const [selectedDate, setSelectedDate] = useState("");
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const isHR = user?.role === "hr";

    const getHeaders = () => ({
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    const getLocalDate = () => {
        const now = new Date();

        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    const fetchAttendance = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            if (isHR) {
                const params = selectedDate
                    ? { date: selectedDate }
                    : {};

                const response = await axios.get(
                    `${API_URL}/all`,
                    {
                        ...getHeaders(),
                        params
                    }
                );

                setAttendance(response.data.attendance || []);
            } else {
                const response = await axios.get(
                    `${API_URL}/my`,
                    getHeaders()
                );

                const records = response.data.attendance || [];

                setAttendance(records);

                const today = getLocalDate();

                const todayRecord = records.find(
                    (record) => record.date === today
                );

                setTodayAttendance(todayRecord || null);
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load attendance records."
            );
        } finally {
            setLoading(false);
        }
    }, [isHR, selectedDate, token]);

    useEffect(() => {
        fetchAttendance();
    }, [fetchAttendance]);

    const handleAttendanceAction = async (action) => {
        try {
            setProcessing(true);
            setMessage("");
            setError("");

            const response = await axios.post(
                `${API_URL}/${action}`,
                {},
                getHeaders()
            );

            setMessage(response.data.message);

            await fetchAttendance();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Something went wrong. Please try again."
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

    const formatTime = (date) => {
        if (!date) return "--";

        return new Date(date).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
            timeZone: "Asia/Kolkata"
        });
    };

    const formatDate = (date) => {
        if (!date) return "--";

        return new Date(`${date}T00:00:00`).toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );
    };

    const calculateHours = (checkIn, checkOut) => {
        if (!checkIn || !checkOut) return "--";

        const difference =
            new Date(checkOut) - new Date(checkIn);

        if (difference < 0) return "--";

        const hours = Math.floor(difference / 3600000);
        const minutes = Math.floor(
            (difference % 3600000) / 60000
        );

        return `${hours}h ${minutes}m`;
    };

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="attendance-page">

            {/* Sidebar */}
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
                        onClick={() => navigate("/dashboard")}
                    >
                        ▦ Dashboard
                    </button>

                    {isHR && (
                        <button
                            type="button"
                            className="menu-item"
                            onClick={() => navigate("/employees")}
                        >
                            ♙ Employees
                        </button>
                    )}

                    <button
                        type="button"
                        className="menu-item active"
                    >
                        ◷ Attendance
                    </button>

                    <button
                        type="button"
                        className="menu-item"
                        onClick={() => navigate("/leaves")}
                    >
                        ▤ Leave Management
                    </button>

                    <button
                        type="button"
                        className="menu-item"
                        onClick={() => navigate("/announcements")}
                    >
                        ◈ Announcements
                    </button>

                    <button
                        type="button"
                        className="menu-item"
                        onClick={() => navigate("/training")}
                    >
                        ▣ Training
                    </button>

                    {isHR && (
                        <>
                            <button
                                type="button"
                                className="menu-item"
                                onClick={() => navigate("/reports")}
                            >
                                ▥ Reports & Analytics
                            </button>

                            <button
                                type="button"
                                className="menu-item"
                                onClick={() => navigate("/recycle-bin")}
                            >
                                ♻ Recycle Bin
                            </button>
                        </>
                    )}

                </div>

                <button
                    type="button"
                    className="sidebar-logout"
                    onClick={handleLogout}
                >
                    ↪ Logout
                </button>

            </aside>

            {/* Main Content */}
            <main className="attendance-main">

                <header className="attendance-header">

                    <div>
                        <h1>Attendance Management</h1>
                        <p>
                            {isHR
                                ? "Monitor employee attendance records."
                                : "Track your daily attendance and working hours."}
                        </p>
                    </div>

                    <div className="attendance-user">

                        <div className="user-avatar">
                            {user.name.charAt(0).toUpperCase()}
                        </div>

                        <div>
                            <strong>{user.name}</strong>
                            <small>
                                {isHR
                                    ? "HR Administrator"
                                    : user.role === "manager"
                                    ? "Manager"
                                    : "Employee"}
                            </small>
                        </div>

                    </div>

                </header>

                <section className="attendance-welcome">

                    <div>
                        <span>ATTENDANCE OVERVIEW</span>

                        <h2>
                            {isHR
                                ? "Employee Attendance"
                                : "Your Attendance"}
                        </h2>

                        <p>
                            Keep track of attendance records with StaffSync.
                        </p>
                    </div>

                    <div className="attendance-date">
                        <span>Today's Date</span>
                        <strong>
                            {new Date().toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "long",
                                year: "numeric"
                            })}
                        </strong>
                    </div>

                </section>

                {message && (
                    <div className="attendance-message success-message">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="attendance-message error-message">
                        {error}
                    </div>
                )}

                {!isHR && (
                    <section className="attendance-action-card">

                        <div>
                            <h3>Today's Attendance</h3>
                            <p>Mark your attendance for today.</p>
                        </div>

                        <div className="attendance-action-buttons">

                            <button
                                className="checkin-button"
                                disabled={processing || !!todayAttendance}
                                onClick={() =>
                                    handleAttendanceAction("check-in")
                                }
                            >
                                {processing
                                    ? "Processing..."
                                    : todayAttendance
                                    ? "✓ Checked In"
                                    : "↪ Check In"}
                            </button>

                            <button
                                className="checkout-button"
                                disabled={
                                    processing ||
                                    !todayAttendance ||
                                    !!todayAttendance?.checkOut
                                }
                                onClick={() =>
                                    handleAttendanceAction("check-out")
                                }
                            >
                                {todayAttendance?.checkOut
                                    ? "✓ Checked Out"
                                    : "↗ Check Out"}
                            </button>

                        </div>

                        <div className="attendance-timings">

                            <div>
                                <span>Check-In Time</span>
                                <strong>
                                    {formatTime(todayAttendance?.checkIn)}
                                </strong>
                            </div>

                            <div>
                                <span>Check-Out Time</span>
                                <strong>
                                    {formatTime(todayAttendance?.checkOut)}
                                </strong>
                            </div>

                            <div>
                                <span>Status</span>
                                <strong
                                    className={
                                        todayAttendance
                                            ? "present-status"
                                            : "pending-status"
                                    }
                                >
                                    {todayAttendance
                                        ? "Present"
                                        : "Not Marked"}
                                </strong>
                            </div>

                        </div>

                    </section>
                )}

                <section className="attendance-records">

                    <div className="attendance-records-header">

                        <div>
                            <h3>
                                {isHR
                                    ? "All Attendance Records"
                                    : "My Attendance History"}
                            </h3>

                            <p>
                                View and track attendance records.
                            </p>
                        </div>

                        {isHR && (
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) =>
                                    setSelectedDate(e.target.value)
                                }
                                max={getLocalDate()}
                                className="attendance-date-filter"
                            />
                        )}

                    </div>

                    {loading ? (
                        <div className="attendance-empty">
                            Loading attendance records...
                        </div>
                    ) : attendance.length === 0 ? (
                        <div className="attendance-empty">
                            No attendance records found.
                        </div>
                    ) : (
                        <div className="attendance-table-wrapper">

                            <table className="attendance-table">

                                <thead>
                                    <tr>
                                        <th>Date</th>

                                        {isHR && (
                                            <>
                                                <th>Employee</th>
                                                <th>Department</th>
                                            </>
                                        )}

                                        <th>Check In</th>
                                        <th>Check Out</th>
                                        <th>Working Hours</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {attendance.map((record) => (
                                        <tr key={record._id}>

                                            <td>
                                                {formatDate(record.date)}
                                            </td>

                                            {isHR && (
                                                <>
                                                    <td>
                                                        {record.user?.name ||
                                                            "Unknown"}
                                                        <small className="employee-email">
                                                            {record.user?.email || ""}
                                                        </small>
                                                    </td>

                                                    <td>
                                                        {record.user?.department ||
                                                            "--"}
                                                    </td>
                                                </>
                                            )}

                                            <td>
                                                {formatTime(record.checkIn)}
                                            </td>

                                            <td>
                                                {formatTime(record.checkOut)}
                                            </td>

                                            <td>
                                                {calculateHours(
                                                    record.checkIn,
                                                    record.checkOut
                                                )}
                                            </td>

                                            <td>
                                                <span className="attendance-status-badge">
                                                    {record.status}
                                                </span>
                                            </td>

                                        </tr>
                                    ))}
                                </tbody>

                            </table>

                        </div>
                    )}

                </section>

                <footer className="dashboard-footer">
                    © 2026 StaffSync. All rights reserved.
                </footer>

            </main>

        </div>
    );
}

export default Attendance;
