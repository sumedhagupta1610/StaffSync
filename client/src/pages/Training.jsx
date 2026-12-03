
import { useCallback, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Training.css";

const API_URL = "http://localhost:5000/api/trainings";

function Training() {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("staffsyncUser") || "null");
    const token = localStorage.getItem("staffsyncToken");

    const isHR = user?.role === "hr";

    const [trainings, setTrainings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editingId, setEditingId] = useState(null);

    const emptyForm = {
        title: "",
        description: "",
        trainer: "",
        trainingDate: "",
        duration: "",
        mode: "Online",
        audience: "all"
    };

    const [form, setForm] = useState(emptyForm);

    const headers = {
        Authorization: `Bearer ${token}`
    };

    const fetchTrainings = useCallback(async () => {
        try {
            setLoading(true);
            const response = await axios.get(API_URL, { headers });
            setTrainings(response.data.trainings || []);
            setError("");
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load trainings.");
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchTrainings();
    }, [fetchTrainings]);

    if (!user || !token) {
        return <Navigate to="/login" replace />;
    }

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const resetForm = () => {
        setForm(emptyForm);
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingId) {
                await axios.put(`${API_URL}/${editingId}`, form, { headers });
                alert("Training updated successfully!");
            } else {
                await axios.post(API_URL, form, { headers });
                alert("Training created successfully!");
            }

            resetForm();
            fetchTrainings();
        } catch (err) {
            alert(err.response?.data?.message || "Unable to save training.");
        }
    };

    const handleEdit = (training) => {
        setEditingId(training._id);

        setForm({
            title: training.title,
            description: training.description,
            trainer: training.trainer,
            trainingDate: new Date(training.trainingDate).toISOString().split("T")[0],
            duration: training.duration,
            mode: training.mode,
            audience: training.audience
        });

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this training?")) return;

        try {
            await axios.delete(`${API_URL}/${id}`, { headers });
            alert("Training deleted successfully!");
            fetchTrainings();
        } catch (err) {
            alert(err.response?.data?.message || "Unable to delete training.");
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("staffsyncToken");
        localStorage.removeItem("staffsyncUser");
        navigate("/login");
    };

    return (
        <div className="training-page">
            <nav className="training-navbar">
                <h2 className="training-brand">StaffSync</h2>

                <div className="training-nav-links">
                    <button onClick={() => navigate("/dashboard")}>Dashboard</button>

                    {isHR && (
                        <button onClick={() => navigate("/employees")}>Employees</button>
                    )}

                    <button onClick={() => navigate("/attendance")}>Attendance</button>
                    <button onClick={() => navigate("/leaves")}>Leave Management</button>
                    <button onClick={() => navigate("/announcements")}>Announcements</button>
                    <button className="training-active">Training</button>

                    {isHR && (
                        <>
                            <button onClick={() => navigate("/reports")}>Reports</button>
                            <button onClick={() => navigate("/recycle-bin")}>Recycle Bin</button>
                        </>
                    )}

                    <button className="training-logout" onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </nav>

            <main className="training-container">
                <div className="training-heading">
                    <h1>Training & Development</h1>
                    <p>Explore training programs and improve your professional skills.</p>
                </div>

                {isHR && (
                    <section className="training-form-card">
                        <h2>{editingId ? "Edit Training" : "Create New Training"}</h2>

                        <form onSubmit={handleSubmit} className="training-form">
                            <div className="training-form-grid">
                                <div className="training-field">
                                    <label>Training Title</label>
                                    <input name="title" value={form.title} onChange={handleChange} required placeholder="Enter training title" />
                                </div>

                                <div className="training-field">
                                    <label>Trainer Name</label>
                                    <input name="trainer" value={form.trainer} onChange={handleChange} required placeholder="Enter trainer name" />
                                </div>

                                <div className="training-field">
                                    <label>Training Date</label>
                                    <input type="date" name="trainingDate" value={form.trainingDate} onChange={handleChange} required />
                                </div>

                                <div className="training-field">
                                    <label>Duration</label>
                                    <input name="duration" value={form.duration} onChange={handleChange} required placeholder="Example: 2 Hours / 3 Days" />
                                </div>

                                <div className="training-field">
                                    <label>Training Mode</label>
                                    <select name="mode" value={form.mode} onChange={handleChange}>
                                        <option value="Online">Online</option>
                                        <option value="Offline">Offline</option>
                                    </select>
                                </div>

                                <div className="training-field">
                                    <label>Audience</label>
                                    <select name="audience" value={form.audience} onChange={handleChange}>
                                        <option value="all">Everyone</option>
                                        <option value="employee">Employees</option>
                                        <option value="manager">Managers</option>
                                        <option value="hr">HR</option>
                                    </select>
                                </div>
                            </div>

                            <div className="training-field">
                                <label>Description</label>
                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    required
                                    rows="4"
                                    placeholder="Enter training description"
                                />
                            </div>

                            <div className="training-form-actions">
                                <button type="submit" className="training-primary-btn">
                                    {editingId ? "Update Training" : "Create Training"}
                                </button>

                                {editingId && (
                                    <button type="button" className="training-cancel-btn" onClick={resetForm}>
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </form>
                    </section>
                )}

                <section className="training-list-section">
                    <h2>Available Trainings</h2>

                    {loading && <p>Loading trainings...</p>}
                    {error && <p className="training-error">{error}</p>}

                    {!loading && !error && trainings.length === 0 && (
                        <p className="training-empty">No training programs available currently.</p>
                    )}

                    <div className="training-grid">
                        {trainings.map((training) => (
                            <article className="training-card" key={training._id}>
                                <div className="training-card-top">
                                    <span className="training-mode">{training.mode}</span>
                                    <span className="training-audience">
                                        {training.audience === "all" ? "Everyone" : training.audience}
                                    </span>
                                </div>

                                <h3>{training.title}</h3>
                                <p className="training-description">{training.description}</p>

                                <div className="training-details">
                                    <p><strong>Trainer:</strong> {training.trainer}</p>
                                    <p><strong>Date:</strong> {new Date(training.trainingDate).toLocaleDateString()}</p>
                                    <p><strong>Duration:</strong> {training.duration}</p>
                                    <p><strong>Added by:</strong> {training.createdBy?.name || "HR"}</p>
                                </div>

                                {isHR && (
                                    <div className="training-card-actions">
                                        <button onClick={() => handleEdit(training)}>Edit</button>
                                        <button className="training-delete-btn" onClick={() => handleDelete(training._id)}>
                                            Delete
                                        </button>
                                    </div>
                                )}
                            </article>
                        ))}
                    </div>
                </section>
            </main>
        </div>
    );
}

export default Training;
