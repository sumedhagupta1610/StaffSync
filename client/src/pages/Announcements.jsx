
import { useCallback, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:5000/api/announcements";

function Announcements() {
    const navigate = useNavigate();

    const user = JSON.parse(
        localStorage.getItem("staffsyncUser") || "null"
    );
    const token = localStorage.getItem("staffsyncToken");

    const isHR = user?.role === "hr";

    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editingId, setEditingId] = useState(null);

    const [form, setForm] = useState({
        title: "",
        message: "",
        audience: "all"
    });

    const headers = {
        Authorization: `Bearer ${token}`
    };

    const fetchAnnouncements = useCallback(async () => {
        try {
            setLoading(true);
            const response = await axios.get(API_URL, { headers });
            setAnnouncements(response.data.announcements || []);
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load announcements."
            );
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchAnnouncements();
    }, [fetchAnnouncements]);

    if (!user || !token) {
        return <Navigate to="/login" replace />;
    }

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const resetForm = () => {
        setForm({
            title: "",
            message: "",
            audience: "all"
        });
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingId) {
                await axios.put(
                    `${API_URL}/${editingId}`,
                    form,
                    { headers }
                );
                alert("Announcement updated successfully!");
            } else {
                await axios.post(API_URL, form, { headers });
                alert("Announcement published successfully!");
            }

            resetForm();
            fetchAnnouncements();
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Something went wrong."
            );
        }
    };

    const handleEdit = (announcement) => {
        setEditingId(announcement._id);
        setForm({
            title: announcement.title,
            message: announcement.message,
            audience: announcement.audience
        });

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this announcement?")) {
            return;
        }

        try {
            await axios.delete(`${API_URL}/${id}`, { headers });
            alert("Announcement deleted successfully!");
            fetchAnnouncements();
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to delete announcement."
            );
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("staffsyncToken");
        localStorage.removeItem("staffsyncUser");
        navigate("/login");
    };

    const pageStyle = {
        minHeight: "100vh",
        background: "#f5f7fc",
        fontFamily: "Arial, sans-serif",
        padding: "25px"
    };

    const buttonStyle = {
        padding: "10px 16px",
        border: "none",
        borderRadius: "7px",
        background: "#263b80",
        color: "white",
        cursor: "pointer",
        marginRight: "8px"
    };

    return (
        <div style={pageStyle}>
            <aside style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "10px",
                alignItems: "center",
                marginBottom: "25px"
            }}>
                <strong style={{ fontSize: "22px", color: "#263b80", marginRight: "20px" }}>
                    StaffSync
                </strong>

                <button style={buttonStyle} onClick={() => navigate("/dashboard")}>
                    Dashboard
                </button>

                {isHR && (
                    <button style={buttonStyle} onClick={() => navigate("/employees")}>
                        Employees
                    </button>
                )}

                <button style={buttonStyle} onClick={() => navigate("/attendance")}>
                    Attendance
                </button>

                <button style={buttonStyle} onClick={() => navigate("/leaves")}>
                    Leave Management
                </button>

                <button style={{ ...buttonStyle, background: "#5266b5" }}>
                    Announcements
                </button>

                <button style={buttonStyle} onClick={() => navigate("/training")}>
                    Training
                </button>

                {isHR && (
                    <>
                        <button style={buttonStyle} onClick={() => navigate("/reports")}>
                            Reports
                        </button>
                        <button style={buttonStyle} onClick={() => navigate("/recycle-bin")}>
                            Recycle Bin
                        </button>
                    </>
                )}

                <button
                    style={{ ...buttonStyle, background: "#c0392b" }}
                    onClick={handleLogout}
                >
                    Logout
                </button>
            </aside>

            <main style={{ maxWidth: "1100px", margin: "auto" }}>
                <h1 style={{ color: "#263b80" }}>Announcements</h1>
                <p style={{ color: "#666" }}>
                    Stay updated with the latest company announcements.
                </p>

                {isHR && (
                    <section style={{
                        background: "white",
                        padding: "22px",
                        borderRadius: "12px",
                        marginBottom: "25px",
                        boxShadow: "0 2px 10px #0000000d"
                    }}>
                        <h2>{editingId ? "Edit Announcement" : "Publish New Announcement"}</h2>

                        <form onSubmit={handleSubmit}>
                            <label>Title</label>
                            <input
                                name="title"
                                value={form.title}
                                onChange={handleChange}
                                required
                                placeholder="Enter announcement title"
                                style={{
                                    display: "block",
                                    width: "100%",
                                    padding: "12px",
                                    margin: "8px 0 15px",
                                    border: "1px solid #ddd",
                                    borderRadius: "7px"
                                }}
                            />

                            <label>Message</label>
                            <textarea
                                name="message"
                                value={form.message}
                                onChange={handleChange}
                                required
                                rows="4"
                                placeholder="Write your announcement..."
                                style={{
                                    display: "block",
                                    width: "100%",
                                    padding: "12px",
                                    margin: "8px 0 15px",
                                    border: "1px solid #ddd",
                                    borderRadius: "7px",
                                    resize: "vertical"
                                }}
                            />

                            <label>Audience</label>
                            <select
                                name="audience"
                                value={form.audience}
                                onChange={handleChange}
                                style={{
                                    display: "block",
                                    padding: "11px",
                                    margin: "8px 0 18px",
                                    border: "1px solid #ddd",
                                    borderRadius: "7px"
                                }}
                            >
                                <option value="all">Everyone</option>
                                <option value="employee">Employees</option>
                                <option value="manager">Managers</option>
                                <option value="hr">HR</option>
                            </select>

                            <button type="submit" style={buttonStyle}>
                                {editingId ? "Update Announcement" : "Publish Announcement"}
                            </button>

                            {editingId && (
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    style={{ ...buttonStyle, background: "#777" }}
                                >
                                    Cancel
                                </button>
                            )}
                        </form>
                    </section>
                )}

                <h2>Latest Announcements</h2>

                {loading && <p>Loading announcements...</p>}

                {error && <p style={{ color: "red" }}>{error}</p>}

                {!loading && !error && announcements.length === 0 && (
                    <p>No announcements available.</p>
                )}

                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                    gap: "18px"
                }}>
                    {announcements.map((item) => (
                        <article
                            key={item._id}
                            style={{
                                background: "white",
                                padding: "22px",
                                borderRadius: "12px",
                                boxShadow: "0 2px 10px #0000000d"
                            }}
                        >
                            <h3 style={{ color: "#263b80", marginTop: 0 }}>
                                {item.title}
                            </h3>

                            <p style={{ lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
                                {item.message}
                            </p>

                            <p style={{ color: "#777", fontSize: "13px" }}>
                                Posted by: {item.postedBy?.name || "HR"}
                            </p>

                            <p style={{ color: "#777", fontSize: "13px" }}>
                                {new Date(item.createdAt).toLocaleString()}
                            </p>

                            <p style={{ fontSize: "13px" }}>
                                Audience: {item.audience}
                            </p>

                            {isHR && (
                                <div>
                                    <button
                                        style={buttonStyle}
                                        onClick={() => handleEdit(item)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        style={{ ...buttonStyle, background: "#c0392b" }}
                                        onClick={() => handleDelete(item._id)}
                                    >
                                        Delete
                                    </button>
                                </div>
                            )}
                        </article>
                    ))}
                </div>
            </main>
        </div>
    );
}

export default Announcements;
