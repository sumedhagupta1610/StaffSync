
import "./index.css";

function Home() {
  const features = [
    {
      icon: "👥",
      title: "Employee Management",
      description: "Manage employee profiles, departments, roles and personal information from one place."
    },
    {
      icon: "📅",
      title: "Attendance Tracking",
      description: "Monitor daily attendance, working hours and employee check-in records."
    },
    {
      icon: "📝",
      title: "Leave Management",
      description: "Apply, review, approve and track leave requests with a simple workflow."
    },
    {
      icon: "📢",
      title: "Company Announcements",
      description: "Keep everyone informed with important company news and updates."
    },
    {
      icon: "🎓",
      title: "Training & Development",
      description: "Organize training programs and support employee growth."
    },
    {
      icon: "📊",
      title: "Reports & Analytics",
      description: "Get meaningful insights into attendance, workforce and HR activities."
    }
  ];

  return (
    <div className="app">
      <nav className="navbar">
        <a href="/" className="brand">
          <span className="brand-icon">S</span>
          Staff<span>Sync</span>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </div>

        <a href="/login" className="nav-login">Login ↗</a>
      </nav>

      <section className="hero" id="home">
        <div className="hero-content">
          <div className="hero-tag">
            <span className="tag-dot"></span>
            SMARTER HR. BETTER WORKPLACE.
          </div>

          <h1>
            Manage your people.
            <br />
            <span>Empower your</span>
            <br />
            workplace.
          </h1>

          <p className="hero-description">
            Simplify HR operations with StaffSync. Manage employees,
            track attendance, handle leaves and bring your entire
            workforce together in one powerful platform.
          </p>

          <div className="hero-buttons">
            <a href="#features" className="primary-btn">
              Explore Features <span>→</span>
            </a>
            <a href="#about" className="secondary-btn">
              Discover StaffSync
            </a>
          </div>

          <div className="hero-trust">
            <div className="trust-icon">✓</div>
            <span>One platform. Every HR need.</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-circle"></div>

          <div className="dashboard-card">
            <div className="dashboard-top">
              <div>
                <span className="small-label">STAFFSYNC OVERVIEW</span>
                <h3>Workforce Dashboard</h3>
              </div>
              <span className="dashboard-menu">•••</span>
            </div>

            <div className="welcome-box">
              <div>
                <span>Welcome to StaffSync</span>
                <h3>People first. Always.</h3>
              </div>
              <div className="welcome-icon">✦</div>
            </div>

            <div className="stat-grid">
              <div className="stat-box">
                <span>Employees</span>
                <h2>250+</h2>
                <small>Workforce management</small>
              </div>
              <div className="stat-box">
                <span>Attendance</span>
                <h2>98%</h2>
                <small>Daily tracking</small>
              </div>
              <div className="stat-box">
                <span>Leave Requests</span>
                <h2>12</h2>
                <small>Approval workflow</small>
              </div>
              <div className="stat-box">
                <span>Departments</span>
                <h2>08</h2>
                <small>Organized teams</small>
              </div>
            </div>

            <div className="dashboard-bottom">
              <span className="bottom-dot"></span>
              Your workplace, connected.
            </div>
          </div>

          <div className="floating-card">
            <span>✦</span>
            Simplify your HR
          </div>
        </div>
      </section>

      <section className="features-section" id="features">
        <div className="section-heading">
          <span className="section-tag">WHAT WE OFFER</span>
          <h2>Everything HR needs.<br /><span>All in one place.</span></h2>
          <p>
            From employee records to workforce insights,
            manage every important HR operation effortlessly.
          </p>
        </div>

        <div className="features-grid">
          {features.map((feature, index) => (
            <div className="feature-card" key={index}>
              <div className="feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
              <a href="/login">Explore more →</a>
            </div>
          ))}
        </div>
      </section>

      <section className="about-section" id="about">
        <div className="about-content">
          <span className="section-tag">WHY STAFFSYNC?</span>
          <h2>Less paperwork.<br /><span>More productivity.</span></h2>
          <p>
            StaffSync brings HR teams, managers and employees
            together through a centralized and easy-to-use platform.
            Spend less time on repetitive tasks and more time
            building a better workplace.
          </p>
          <a href="/login" className="primary-btn">
            Get Started <span>→</span>
          </a>
        </div>

        <div className="about-visual">
          <div className="about-symbol">S</div>
          <div className="about-caption">
            <strong>One connected workplace.</strong>
            <span>Built for people and productivity.</span>
          </div>
        </div>
      </section>

      <footer className="footer">
        <a href="/" className="brand">
          <span className="brand-icon">S</span>
          Staff<span>Sync</span>
        </a>
        <p>© 2026 StaffSync. All rights reserved.</p>
        <span>People. Process. Progress.</span>
      </footer>
    </div>
  );
}

export default Home;
