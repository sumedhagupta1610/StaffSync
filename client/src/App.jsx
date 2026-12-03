
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./Home";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import RecycleBin from "./pages/RecycleBin";
import Attendance from "./pages/Attendance";
import Leaves from "./pages/Leaves";
import Announcements from "./pages/Announcements";
import Training from "./pages/Training";
import Reports from "./pages/Reports";

function ComingSoon({ title }) {
    return (
        <div
            style={{
                minHeight: "100vh",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                background: "#f5f7fc",
                fontFamily: "Arial, sans-serif",
                textAlign: "center",
                padding: "20px"
            }}
        >
            <h1 style={{ color: "#263b80" }}>StaffSync</h1>
            <h2>{title}</h2>
            <p>This module is under development.</p>

            <button
                onClick={() => window.history.back()}
                style={{
                    marginTop: "15px",
                    padding: "12px 24px",
                    background: "#263b80",
                    color: "#fff",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer"
                }}
            >
                Go Back
            </button>
        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />

                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/employees" element={<Employees />} />
                <Route path="/recycle-bin" element={<RecycleBin />} />
                <Route path="/attendance" element={<Attendance />} />
                <Route path="/leaves" element={<Leaves />} />

                <Route path="/announcements" element={<Announcements />} />
                <Route path="/training" element={<Training />} />
                <Route path="/reports" element={<Reports />} />

                <Route
                    path="*"
                    element={<ComingSoon title="Page Not Found" />}
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
