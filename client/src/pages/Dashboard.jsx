
import { useNavigate, Navigate } from "react-router-dom";
import "./Dashboard.css";

function Dashboard() {
    const navigate = useNavigate();

    const user = JSON.parse(
        localStorage.getItem("staffsyncUser") || "null"
    );

    const handleLogout = () => {
        localStorage.removeItem("staffsyncToken");
        localStorage.removeItem("staffsyncUser");
        navigate("/login");
    };

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    const isHR = user.role === "hr";
    const isManager = user.role === "manager";
    const isEmployee = user.role === "employee";

    const menuItems = [
        {
            label: "Dashboard",
            icon: "▦",
            path: "/dashboard",
            visible: true
        },
        {
            label: "Employees",
            icon: "♙",
            path: "/employees",
            visible: isHR
        },
        {
            label: "Attendance",
            icon: "◷",
            path: "/attendance",
            visible: true
        },
        {
            label: "Leave Management",
            icon: "▤",
            path: "/leaves",
            visible: true
        },
        {
            label: "Announcements",
            icon: "◈",
            path: "/announcements",
            visible: true
        },
        {
            label: "Training",
            icon: "▣",
            path: "/training",
            visible: true
        },
        {
            label: "Reports & Analytics",
            icon: "▥",
            path: "/reports",
            visible: isHR
        },
        {
            label: "Recycle Bin",
            icon: "♻",
            path: "/recycle-bin",
            visible: isHR
        }
    ];

    const handleMenuClick = (item) => {
        navigate(item.path);
    };

    return (
        <div className="dashboard-page">

            {/* Sidebar */}
            <aside className="sidebar">

                <div className="dashboard-brand">
                    <span className="brand-icon">S</span>
                    StaffSync
                </div>

                <div className="sidebar-menu">

                    <p className="menu-label">MAIN MENU</p>

                    {menuItems
                        .filter((item) => item.visible)
                        .map((item) => (
                            <button
                                key={item.label}
                                type="button"
                                className={`menu-item ${
                                    item.path === "/dashboard" ? "active" : ""
                                }`}
                                onClick={() => handleMenuClick(item)}
                            >
                                {item.icon} {item.label}
                            </button>
                        ))}

                </div>

                <button
                    type="button"
                    className="sidebar-logout"
                    onClick={handleLogout}
                >
                    ↪ Logout
                </button>

            </aside>

            {/* Main Dashboard */}
            <main className="dashboard-main">

                {/* Header */}
                <header className="dashboard-header">

                    <div>
                        <h1>Dashboard</h1>
                        <p>Welcome back! Here's what's happening today.</p>
                    </div>

                    <div className="header-user">

                        <div className="user-avatar">
                            {user.name?.charAt(0).toUpperCase()}
                        </div>

                        <div>
                            <strong>{user.name}</strong>

                            <small>
                                {isHR
                                    ? "HR Administrator"
                                    : isManager
                                    ? "Manager"
                                    : "Employee"}
                            </small>
                        </div>

                    </div>

                </header>

                {/* Welcome Section */}
                <section className="dashboard-welcome">

                    <div>
                        <span>STAFFSYNC OVERVIEW</span>

                        <h2>
                            Hello, {user.name?.split(" ")[0]}! 👋
                        </h2>

                        <p>
                            Manage your people and keep your workplace organized.
                        </p>
                    </div>

                    <div className="welcome-symbol">✦</div>

                </section>

                {/* Statistics */}
                <section className="stats-grid">

                    <div className="stat-card">
                        <span>Total Employees</span>
                        <h2>--</h2>
                        <small>Employee records will appear here</small>
                    </div>

                    <div className="stat-card">
                        <span>Present Today</span>
                        <h2>--</h2>
                        <small>Attendance overview</small>
                    </div>

                    <div className="stat-card">
                        <span>Pending Leaves</span>
                        <h2>--</h2>
                        <small>Leave requests to review</small>
                    </div>

                    <div className="stat-card">
                        <span>Departments</span>
                        <h2>--</h2>
                        <small>Department overview</small>
                    </div>

                </section>

                {/* Bottom Sections */}
                <section className="dashboard-bottom">

                    {/* Quick Actions */}
                    <div className="dashboard-panel">

                        <h3>Quick Actions</h3>
                        <p>Frequently used HR management tools.</p>

                        <div className="quick-actions">

                            {isHR && (
                                <button
                                    type="button"
                                    onClick={() => navigate("/employees")}
                                >
                                    + Add Employee
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={() => navigate("/attendance")}
                            >
                                ▤ Manage Attendance
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate("/leaves")}
                            >
                                ◷ Manage Leaves
                            </button>

                            {isHR && (
                                <button
                                    type="button"
                                    onClick={() => navigate("/recycle-bin")}
                                >
                                    ♻ Open Recycle Bin
                                </button>
                            )}

                            {isHR && (
                                <button
                                    type="button"
                                    onClick={() => navigate("/announcements")}
                                >
                                    + Post Announcement
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={() => navigate("/training")}
                            >
                                ▣ View Training
                            </button>

                            {isHR && (
                                <button
                                    type="button"
                                    onClick={() => navigate("/reports")}
                                >
                                    ▥ View Reports
                                </button>
                            )}

                        </div>

                    </div>

                    {/* Account Information */}
                    <div className="dashboard-panel">

                        <h3>Account Information</h3>

                        <div className="account-info">
                            <span>Name</span>
                            <strong>{user.name}</strong>
                        </div>

                        <div className="account-info">
                            <span>Email</span>
                            <strong>{user.email}</strong>
                        </div>

                        <div className="account-info">
                            <span>Role</span>
                            <strong>{user.role.toUpperCase()}</strong>
                        </div>

                        <div className="account-info">
                            <span>Account Status</span>
                            <strong className="active-status">Active</strong>
                        </div>

                    </div>

                </section>

                <footer className="dashboard-footer">
                    © 2026 StaffSync. All rights reserved.
                </footer>

            </main>

        </div>
    );
}

export default Dashboard;
