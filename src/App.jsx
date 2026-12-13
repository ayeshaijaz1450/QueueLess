
import { useState, useEffect } from "react";
import "./App.css";
import "./QueueLessPages.css";
import "./NotificationCenter.css";

const API_URL = import.meta.env.DEV
  ? "http://localhost/queueless-api"
  : "/queueless-api";
const services = [
  {
    icon: "▦",
    title: "Online Appointments",
    description: "Book your visit with a doctor in just a few simple steps.",
  },
  {
    icon: "◷",
    title: "Smart Queue System",
    description: "Get a digital token and follow your queue without waiting in line.",
  },
  {
    icon: "♧",
    title: "Instant Notifications",
    description: "Stay updated with timely information about your appointment and queue.",
  },
];

const aboutFeatures = [
  ["✓", "Easy Appointment Booking", "Choose a suitable department and request an appointment online."],
  ["◷", "Digital Queue Management", "Check your token status and see how many patients are ahead."],
  ["⌚", "Better Time Management", "Spend less time waiting and more time focusing on your health."],
  ["♡", "Timely Updates", "Get clear updates about your appointment and queue progress."],
];

const processSteps = [
  ["01", "Book an Appointment", "Select a service, doctor and convenient appointment time."],
  ["02", "Get Your Token", "Receive a digital token for your visit."],
  ["03", "Track Your Queue", "Follow your queue position and estimated waiting time."],
  ["04", "Visit with Confidence", "Arrive at the right time and enjoy a smoother visit."],
];

function App() {
  const [activePage, setActivePage] = useState("home");

  const [authMessage, setAuthMessage] = useState("");
  const [authMessageType, setAuthMessageType] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState(null);

  // PATIENT APPOINTMENTS
  const [appointments, setAppointments] = useState([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(false);
  const [appointmentsError, setAppointmentsError] = useState("");
  const [deletingAppointmentId, setDeletingAppointmentId] = useState(null);
  const [deleteMessage, setDeleteMessage] = useState("");
  const [deleteError, setDeleteError] = useState("");

  // PATIENT NOTIFICATIONS
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationsError, setNotificationsError] = useState("");
  const [markingNotificationId, setMarkingNotificationId] = useState(null);

  // STAFF APPOINTMENTS
  const [staffAppointments, setStaffAppointments] = useState([]);
  const [staffLoading, setStaffLoading] = useState(false);
  const [staffError, setStaffError] = useState("");
  const [staffMessage, setStaffMessage] = useState("");
  const [updatingAppointmentId, setUpdatingAppointmentId] = useState(null);

  // USER ROLE
  const userRole = String(
    loggedInUser?.role || loggedInUser?.user_role || ""
  ).toLowerCase();

  const isStaff = userRole === "staff" || userRole === "admin";

  // BOOKING STATES
  const [hospitals, setHospitals] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [selectedHospital, setSelectedHospital] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState("");

  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");

  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [bookingConfirmation, setBookingConfirmation] = useState(null);

  // NAVIGATION WITH ROLE PROTECTION
  const goTo = (page) => {
    if (loggedInUser) {
      if (isStaff && ["dashboard", "book-appointment", "notifications"].includes(page)) {
        page = "staff-dashboard";
      }

      if (!isStaff && page === "staff-dashboard") {
        page = "dashboard";
      }
    }

    setActivePage(page);
    setAuthMessage("");
    setAuthMessageType("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // AUTOMATIC ROLE-BASED PAGE PROTECTION
  useEffect(() => {
    if (!loggedInUser) return;

    if (
      isStaff &&
      ["dashboard", "book-appointment", "notifications"].includes(activePage)
    ) {
      setActivePage("staff-dashboard");
    }

    if (!isStaff && activePage === "staff-dashboard") {
      setActivePage("dashboard");
    }
  }, [loggedInUser, isStaff, activePage]);

  // READ API LIST DATA
  const readList = (data, key) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.[key])) return data[key];
    if (Array.isArray(data?.data)) return data.data;
    return [];
  };

  // LOAD PATIENT'S OWN APPOINTMENTS
  const loadAppointments = async () => {
    if (isStaff || !loggedInUser) return;

    setAppointmentsLoading(true);
    setAppointmentsError("");

    try {
      const response = await fetch(
        `${API_URL}/get_my_appointments.php`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load appointments.");
      }

      setAppointments(data.appointments || []);
    } catch (error) {
      setAppointmentsError(error.message || "Unable to connect to server.");
    } finally {
      setAppointmentsLoading(false);
    }
  };

  // LOAD NOTIFICATIONS FOR THE LOGGED-IN PATIENT
  const loadNotifications = async () => {
    if (isStaff || !loggedInUser) return;

    setNotificationsLoading(true);
    setNotificationsError("");

    try {
      const response = await fetch(`${API_URL}/get_notifications.php`, {
        method: "GET",
        credentials: "include",
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load notifications.");
      }

      setNotifications(Array.isArray(data.notifications) ? data.notifications : []);
      setUnreadCount(Number(data.unread_count || 0));
    } catch (error) {
      setNotificationsError(error.message || "Unable to load notifications.");
    } finally {
      setNotificationsLoading(false);
    }
  };

  useEffect(() => {
    if (loggedInUser && !isStaff && ["dashboard", "notifications"].includes(activePage)) {
      loadNotifications();
    }
  }, [activePage, loggedInUser]);

  const handleMarkNotificationRead = async (notificationId) => {
    if (isStaff || !loggedInUser) return;

    setMarkingNotificationId(Number(notificationId));
    setNotificationsError("");

    try {
      const response = await fetch(`${API_URL}/mark_notification_read.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ notification_id: Number(notificationId) }),
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update notification.");
      }

      setNotifications((previous) => previous.map((item) =>
        Number(item.id) === Number(notificationId) ? { ...item, is_read: 1 } : item
      ));
      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (error) {
      setNotificationsError(error.message || "Unable to update notification.");
    } finally {
      setMarkingNotificationId(null);
    }
  };

  // LOAD PATIENT APPOINTMENTS WHEN PATIENT DASHBOARD OPENS
  useEffect(() => {
    if (activePage === "dashboard" && loggedInUser && !isStaff) {
      loadAppointments();
    }
  }, [activePage, loggedInUser]);

  // DELETE PATIENT APPOINTMENT
  const handleDeleteAppointment = async (appointmentId) => {
    if (isStaff || !loggedInUser) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this appointment?"
    );

    if (!confirmed) return;

    setDeletingAppointmentId(Number(appointmentId));
    setDeleteMessage("");
    setDeleteError("");

    try {
      const response = await fetch(
        `${API_URL}/delete_appointment.php`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            appointment_id: Number(appointmentId),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete appointment.");
      }

      setAppointments((previous) =>
        previous.filter(
          (appointment) =>
            Number(appointment.id) !== Number(appointmentId)
        )
      );

      setDeleteMessage(data.message || "Appointment deleted successfully!");
    } catch (error) {
      setDeleteError(error.message || "Unable to delete appointment.");
    } finally {
      setDeletingAppointmentId(null);
    }
  };

  // LOAD ALL APPOINTMENTS FOR STAFF
  const loadStaffAppointments = async () => {
    if (!isStaff || !loggedInUser) return;

    setStaffLoading(true);
    setStaffError("");

    try {
      const response = await fetch(
        `${API_URL}/get_all_appointments.php`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to load staff appointments."
        );
      }

      setStaffAppointments(data.appointments || []);
    } catch (error) {
      setStaffError(error.message || "Unable to connect to server.");
    } finally {
      setStaffLoading(false);
    }
  };

  // LOAD STAFF APPOINTMENTS WHEN STAFF DASHBOARD OPENS
  useEffect(() => {
    if (activePage === "staff-dashboard" && loggedInUser && isStaff) {
      loadStaffAppointments();
    }
  }, [activePage, loggedInUser]);

  // UPDATE APPOINTMENT STATUS
  const handleStatusUpdate = async (appointmentId, newStatus) => {
    if (!isStaff || !loggedInUser) return;

    setUpdatingAppointmentId(Number(appointmentId));
    setStaffError("");
    setStaffMessage("");

    try {
      const response = await fetch(
        `${API_URL}/update_appointment_status.php`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            appointment_id: Number(appointmentId),
            status: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update appointment.");
      }

      setStaffMessage(
        data.message || "Appointment status updated successfully!"
      );

      await loadStaffAppointments();
    } catch (error) {
      setStaffError(error.message || "Unable to update appointment status.");
    } finally {
      setUpdatingAppointmentId(null);
    }
  };

  // LOAD HOSPITALS
  useEffect(() => {
    if (activePage !== "book-appointment" || !loggedInUser || isStaff) return;

    let cancelled = false;

    const loadHospitals = async () => {
      setBookingError("");

      try {
        const response = await fetch(
          `${API_URL}/get_hospitals.php`,
          { credentials: "include" }
        );

        const data = await response.json();

        if (!response.ok || data.success === false) {
          throw new Error(data.message || "Could not load hospitals.");
        }

        if (!cancelled) {
          setHospitals(readList(data, "hospitals"));
        }
      } catch (error) {
        if (!cancelled) {
          setBookingError(error.message || "Could not load hospitals.");
        }
      }
    };

    loadHospitals();

    return () => {
      cancelled = true;
    };
  }, [activePage, loggedInUser]);

  // LOAD ALL DEPARTMENTS INDEPENDENTLY OF THE SELECTED HOSPITAL
  useEffect(() => {
    if (activePage !== "book-appointment" || !loggedInUser || isStaff) {
      return;
    }

    let cancelled = false;

    const loadDepartments = async () => {
      setBookingError("");

      try {
        const response = await fetch(
          `${API_URL}/get_departments.php`,
          { credentials: "include" }
        );

        const data = await response.json();

        if (!response.ok || data.success === false) {
          throw new Error(data.message || "Could not load departments.");
        }

        if (!cancelled) {
          setDepartments(readList(data, "departments"));
        }
      } catch (error) {
        if (!cancelled) {
          setDepartments([]);
          setBookingError(error.message || "Could not load departments.");
        }
      }
    };

    loadDepartments();

    return () => {
      cancelled = true;
    };
  }, [activePage, loggedInUser, isStaff]);

  // LOAD DOCTORS WHEN DEPARTMENT CHANGES
  useEffect(() => {
    if (!selectedDepartment || isStaff) {
      setDoctors([]);
      setSelectedDoctor("");
      return;
    }

    let cancelled = false;

    const loadDoctors = async () => {
      try {
        const response = await fetch(
          `${API_URL}/get_doctors.php?department_id=${encodeURIComponent(selectedDepartment)}`,
          { credentials: "include" }
        );

        const data = await response.json();

        if (!response.ok || data.success === false) {
          throw new Error(data.message || "Could not load doctors.");
        }

        if (!cancelled) {
          setDoctors(readList(data, "doctors"));
        }
      } catch (error) {
        if (!cancelled) setBookingError(error.message);
      }
    };

    loadDoctors();

    return () => {
      cancelled = true;
    };
  }, [selectedDepartment, isStaff]);

  // BOOK APPOINTMENT - PATIENT ONLY
  const handleBooking = async (event) => {
    event.preventDefault();

    if (isStaff || !loggedInUser) {
      setBookingError("Only patient accounts can book appointments.");
      return;
    }

    setBookingError("");
    setBookingMessage("");
    setBookingConfirmation(null);

    if (
      !selectedHospital ||
      !selectedDepartment ||
      !selectedDoctor ||
      !appointmentDate ||
      !appointmentTime
    ) {
      setBookingError(
        "Please select hospital, department, doctor, date and time."
      );
      return;
    }

    setBookingLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/book_appointment.php`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            hospital_id: Number(selectedHospital),
            department_id: Number(selectedDepartment),
            doctor_id: Number(selectedDoctor),
            appointment_date: appointmentDate,
            appointment_time: appointmentTime,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Appointment booking failed.");
      }

      setBookingConfirmation(data.appointment);
      setBookingMessage(
        data.message || "Your appointment has been booked successfully!"
      );

      await loadAppointments();
      await loadNotifications();
    } catch (error) {
      setBookingError(error.message || "Unable to connect to server.");
    } finally {
      setBookingLoading(false);
    }
  };

  // SIGNUP AND LOGIN
  const handleSubmit = async (event, signup = false) => {
    event.preventDefault();

    const form = event.currentTarget;

    if (isLoading) return;

    const formData = new FormData(form);

    const email = formData.get("email").trim();
    const password = formData.get("password");

    let requestData = { email, password };

    if (signup) {
      const full_name = formData.get("full_name").trim();
      const confirmPassword = formData.get("confirm_password");

      if (password !== confirmPassword) {
        setAuthMessage("Passwords do not match.");
        setAuthMessageType("error");
        return;
      }

      if (password.length < 8) {
        setAuthMessage("Password must contain at least 8 characters.");
        setAuthMessageType("error");
        return;
      }

      requestData = { full_name, email, password };
    }

    setIsLoading(true);
    setAuthMessage("");
    setAuthMessageType("");

    try {
      const response = await fetch(
        `${API_URL}/${signup ? "signup.php" : "login.php"}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: signup ? "omit" : "include",
          body: JSON.stringify(requestData),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Something went wrong.");
      }

      form.reset();

      if (signup) {
        setAuthMessage("Account created successfully! Please login.");
        setAuthMessageType("success");

        setTimeout(() => {
          setActivePage("login");
          setAuthMessage("Your account has been created. Please login.");
          setAuthMessageType("success");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }, 1800);
      } else {
        const user = data.user;
        const role = String(
          user?.role || user?.user_role || ""
        ).toLowerCase();

        setLoggedInUser(user);
        setAppointments([]);
        setStaffAppointments([]);

        if (role === "staff" || role === "admin") {
          setActivePage("staff-dashboard");
        } else {
          setActivePage("dashboard");
        }

        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (error) {
      setAuthMessage(error.message || "Unable to connect to the server.");
      setAuthMessageType("error");
    } finally {
      setIsLoading(false);
    }
  };

  // LOGOUT
  const handleLogout = async () => {
    try {
      await fetch(`${API_URL}/logout.php`, {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error("Logout request failed:", error);
    }

    setLoggedInUser(null);
    setAppointments([]);
    setStaffAppointments([]);
    setNotifications([]);
    setUnreadCount(0);
    setActivePage("home");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // LOGO
  const Logo = () => (
    <button
      className="brand"
      onClick={() => goTo("home")}
      aria-label="QueueLess home"
    >
      <span className="brand-mark">
        <svg viewBox="0 0 48 48" role="img" aria-label="QueueLess heartbeat logo">
          <path d="M5 25h9l5-11 8 21 6-13h10" />
          <path d="M24 5c-7-6-18-1-18 9 0 11 18 25 18 25s18-14 18-25C42 4 31-1 24 5Z" />
        </svg>
      </span>
      <span>
        Queue<span className="brand-accent">Less</span>
      </span>
    </button>
  );

  // NAVBAR
  const Navbar = () => (
    <header className="site-header">
      <nav className="navbar container">
        <Logo />

        <div className="nav-links">
          <button
            className={activePage === "home" ? "nav-link active" : "nav-link"}
            onClick={() => goTo("home")}
          >
            Home
          </button>

          <button
            className={activePage === "services" ? "nav-link active" : "nav-link"}
            onClick={() => goTo("services")}
          >
            Services
          </button>

          <button
            className={activePage === "about" ? "nav-link active" : "nav-link"}
            onClick={() => goTo("about")}
          >
            About
          </button>
        </div>

        <div className="nav-actions">
          {loggedInUser ? (
            <>
              <button
                className="login-link"
                onClick={() =>
                  goTo(isStaff ? "staff-dashboard" : "dashboard")
                }
              >
                {isStaff ? "Staff Dashboard" : "Dashboard"}
              </button>

              {!isStaff && (
                <button
                  className="login-link notification-nav-link"
                  onClick={() => goTo("notifications")}
                >
                  ♧ Notifications {unreadCount > 0 && <span className="notification-count">{unreadCount}</span>}
                </button>
              )}

              <button
                className="button button-small"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button className="login-link" onClick={() => goTo("login")}>
                Login
              </button>

              <button
                className="button button-small"
                onClick={() => goTo("signup")}
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      </nav>
    </header>
  );

  // FOOTER
  const Footer = () => (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <Logo />
          <p className="footer-description">
            Smarter appointments. Shorter waits. Better healthcare experiences.
          </p>
        </div>

        <div className="footer-links">
          <button onClick={() => goTo("home")}>Home</button>
          <button onClick={() => goTo("services")}>Services</button>
          <button onClick={() => goTo("about")}>About</button>
          {!loggedInUser && (
            <button onClick={() => goTo("login")}>Login</button>
          )}
        </div>
      </div>

      <div className="container copyright">
        © 2026 QueueLess. All rights reserved.
      </div>
    </footer>
  );

  // SERVICE CARDS
  const ServiceCards = () => (
    <div className="service-grid">
      {services.map((service) => (
        <article className="service-card" key={service.title}>
          <div className="service-icon">{service.icon}</div>
          <h3>{service.title}</h3>
          <p>{service.description}</p>
          <button className="text-link" onClick={() => goTo("services")}>
            Explore service <span>→</span>
          </button>
        </article>
      ))}
    </div>
  );

  // HOME PAGE
  const HomePage = () => (
    <main>
      <section className="home-hero">
        <div className="container hero-layout">
          <div className="hero-copy">
            <span className="eyebrow">
              <span className="eyebrow-dot" /> SMARTER HEALTHCARE EXPERIENCE
            </span>

            <h1>
              Your Time Matters.
              <br />
              <span>Skip The Queue.</span>
            </h1>

            <p>
              Healthcare appointments should be simple, organised and
              stress-free. QueueLess helps you book appointments and track
              your queue digitally.
            </p>

            <div className="hero-actions">
              <button className="button" onClick={() => goTo("signup")}>
                Get Started <span>→</span>
              </button>

              <button
                className="button button-outline"
                onClick={() => goTo("services")}
              >
                Explore Services
              </button>
            </div>

            <div className="hero-trust">
              <span className="trust-icon">✓</span>
              <span>Simple booking</span>
              <span className="trust-separator">•</span>
              <span>Smarter waiting</span>
            </div>
          </div>

          <div className="hero-visual">
            <img
              className="hospital-image"
              src="https://businteriors.com/app/uploads/2024/11/22857_004_originaljpeg.jpg"
              alt="Modern hospital reception and waiting area"
            />
          </div>
        </div>
      </section>

      <section className="stats-section">
        <div className="container stats-grid">
          <div><strong>Easy</strong><span>Online booking</span></div>
          <div><strong>Smart</strong><span>Queue tracking</span></div>
          <div><strong>24/7</strong><span>Access to your details</span></div>
          <div><strong>Less</strong><span>Unnecessary waiting</span></div>
        </div>
      </section>

      <section className="section container">
        <div className="section-heading">
          <span className="eyebrow">WHAT WE OFFER</span>
          <h2>Everything you need in <span>one place.</span></h2>
          <p>
            From booking your appointment to tracking your turn, QueueLess
            makes the process easier.
          </p>
        </div>
        <ServiceCards />
      </section>

      <section className="home-cta">
        <div className="container cta-content">
          <div>
            <span className="eyebrow">A BETTER WAY TO WAIT</span>
            <h2>Make your next visit <span>simpler.</span></h2>
            <p>
              Start using a smarter way to manage your healthcare appointments.
            </p>
          </div>

          <button className="button button-light" onClick={() => goTo("signup")}>
            Create Your Account <span>→</span>
          </button>
        </div>
      </section>
    </main>
  );

  // SERVICES PAGE
  const ServicesPage = () => (
    <main className="inner-page">
      <section className="inner-hero container">
        <span className="eyebrow">OUR SERVICES</span>
        <h1>Healthcare visits, <span>made simpler.</span></h1>
        <p>
          QueueLess brings useful digital tools together to make appointment
          booking and queue management easier.
        </p>
      </section>

      <section className="container inner-section">
        <ServiceCards />

        <div className="service-detail">
          <div>
            <span className="eyebrow">HOW IT HELPS</span>
            <h2>More control over your <span>time.</span></h2>
          </div>

          <p>
            Use one simple platform to request appointments, receive a token
            and keep track of your queue. The goal is to make every visit more
            organised for patients and healthcare teams.
          </p>
        </div>
      </section>
    </main>
  );

  // ABOUT PAGE
  const AboutPage = () => (
    <main className="about-page">
      <section className="about-hero">
        <div className="container about-hero-container">
          <div className="about-hero-content">
            <span className="eyebrow">ABOUT QUEUELESS</span>
            <h1>A better way to experience <span>healthcare.</span></h1>
            <p>
              We believe your healthcare journey should begin with clarity,
              not a long waiting line. QueueLess makes appointments and queue
              updates easier to manage.
            </p>

            <button className="button" onClick={() => goTo("services")}>
              Discover Our Services <span>→</span>
            </button>
          </div>

          <div className="about-hero-visual">
            <img
              src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1100&q=85"
              alt="Female doctor in a white coat"
            />

            <div className="about-image-note">
              <span className="check-circle">✓</span>
              <span>
                <strong>Care that respects your time</strong>
                <small>A smoother healthcare experience</small>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="about-story-section">
        <div className="container about-story-container">
          <div className="about-story-heading">
            <span className="eyebrow">OUR STORY</span>
            <h2>Making healthcare <span>more organised.</span></h2>
          </div>

          <div className="about-story-content">
            <p>
              Long waiting times and uncertain queues can make a healthcare
              visit stressful. QueueLess is designed to bring more structure
              to this experience through digital appointment booking and
              queue tracking.
            </p>
            <p>
              Our aim is simple: help patients understand their appointment
              details, stay informed and make better use of their time.
            </p>
          </div>
        </div>
      </section>

      <section className="about-purpose-section">
        <div className="container">
          <div className="section-heading about-purpose-heading">
            <span className="eyebrow">WHAT DRIVES US</span>
            <h2>Our mission and <span>vision.</span></h2>
          </div>

          <div className="about-purpose-grid">
            <article className="purpose-card mission-card">
              <div className="purpose-icon">◎</div>
              <h3>Our Mission</h3>
              <p>
                To make healthcare appointments more accessible and queue
                management more convenient through a simple digital experience.
              </p>
            </article>

            <article className="purpose-card vision-card">
              <div className="purpose-icon">✧</div>
              <h3>Our Vision</h3>
              <p>
                To create a healthcare experience where patients feel informed,
                organised and confident about their time.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="about-process-section">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">SIMPLE PROCESS</span>
            <h2>How QueueLess <span>works.</span></h2>
            <p>Four simple steps to a more organised visit.</p>
          </div>

          <div className="about-process-grid">
            {processSteps.map(([number, title, description]) => (
              <article className="process-card" key={number}>
                <div className="process-top">
                  <span className="process-number">{number}</span>
                  <span className="process-icon">↗</span>
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="about-features-section">
        <div className="container about-features-container">
          <div className="about-features-intro">
            <span className="eyebrow">WHY QUEUELESS</span>
            <h2>Designed around <span>your time.</span></h2>
            <p>
              Useful features that make managing your healthcare visit clearer
              and more convenient.
            </p>
          </div>

          <div className="about-features-grid">
            {aboutFeatures.map(([icon, title, description]) => (
              <article className="about-feature-card" key={title}>
                <span className="about-feature-icon">{icon}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="about-final-cta">
        <div className="container">
          <span className="eyebrow">YOUR TIME MATTERS</span>
          <h2>Ready for a smarter <span>visit?</span></h2>
          <p>Join QueueLess and make your appointment experience simpler.</p>
          <button className="button button-light" onClick={() => goTo("signup")}>
            Get Started <span>→</span>
          </button>
        </div>
      </section>
    </main>
  );

  // PATIENT DASHBOARD
  const DashboardPage = () => {
    const upcomingAppointments = appointments.filter(
      (appointment) =>
        !["completed", "cancelled"].includes(
          String(appointment.status).toLowerCase()
        )
    );

    return (
      <main className="dashboard-page">
        <div className="dashboard-container">
          <div className="dashboard-heading">
            <div>
              <span className="eyebrow">PATIENT PORTAL</span>
              <h1>
                Welcome, {loggedInUser?.name || loggedInUser?.full_name || "Patient"}!
              </h1>
              <p>
                Manage your appointments and keep track of your healthcare visits.
              </p>
            </div>

            <button
              className="button dashboard-refresh"
              onClick={loadAppointments}
              disabled={appointmentsLoading}
            >
              {appointmentsLoading ? "Loading..." : "↻ Refresh"}
            </button>
          </div>

          <div className="dashboard-stats">
            <article className="dashboard-stat">
              <span className="dashboard-stat-icon">▦</span>
              <span>Total Appointments</span>
              <strong>{appointments.length}</strong>
            </article>

            <article className="dashboard-stat">
              <span className="dashboard-stat-icon">◷</span>
              <span>Upcoming Appointments</span>
              <strong>{upcomingAppointments.length}</strong>
            </article>

            <article className="dashboard-stat">
              <span className="dashboard-stat-icon">✓</span>
              <span>Completed Visits</span>
              <strong>
                {appointments.filter(
                  (a) => String(a.status).toLowerCase() === "completed"
                ).length}
              </strong>
            </article>
          </div>

          <section className="dashboard-panel">
            <div className="dashboard-panel-heading">
              <div>
                <span className="eyebrow">YOUR RECORDS</span>
                <h2>My Appointments</h2>
              </div>

              <button
                className="button button-small"
                onClick={() => goTo("book-appointment")}
              >
                + Book Appointment
              </button>
            </div>

            {deleteMessage && (
              <p className="booking-alert booking-alert-success" role="status">
                {deleteMessage}
              </p>
            )}

            {deleteError && (
              <p className="booking-alert booking-alert-error" role="alert">
                {deleteError}
              </p>
            )}

            {appointmentsLoading ? (
              <p className="dashboard-message">Loading your appointments...</p>
            ) : appointmentsError ? (
              <p className="dashboard-error">{appointmentsError}</p>
            ) : appointments.length === 0 ? (
              <div className="dashboard-empty">
                <div className="dashboard-empty-icon">♡</div>
                <h3>No appointments yet</h3>
                <p>Your booked appointments will appear here.</p>
                <button className="button" onClick={() => goTo("book-appointment")}>
                  Book Your First Appointment
                </button>
              </div>
            ) : (
              <div className="appointment-table-wrap">
                <table className="appointment-table">
                  <thead>
                    <tr>
                      <th>Token</th>
                      <th>Hospital & Department</th>
                      <th>Doctor</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {appointments.map((appointment) => {
                      const status = String(appointment.status).toLowerCase();

                      return (
                        <tr key={appointment.id}>
                          <td>
                            <strong className="appointment-token">
                              {appointment.token_number}
                            </strong>
                          </td>

                          <td>
                            <strong>{appointment.hospital_name}</strong>
                            <small>{appointment.department_name}</small>
                          </td>

                          <td>{appointment.doctor_name}</td>
                          <td>{appointment.appointment_date}</td>
                          <td>{appointment.appointment_time}</td>

                          <td>
                            <span className={`appointment-status status-${status}`}>
                              {appointment.status}
                            </span>
                          </td>

                          <td>
                            {status === "booked" ? (
                              <button
                                className="button button-small"
                                onClick={() => handleDeleteAppointment(appointment.id)}
                                disabled={
                                  deletingAppointmentId === Number(appointment.id)
                                }
                              >
                                {deletingAppointmentId === Number(appointment.id)
                                  ? "Deleting..."
                                  : "Delete"}
                              </button>
                            ) : (
                              <span>—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    );
  };

  // STAFF DASHBOARD
  const StaffDashboard = () => {
    const total = staffAppointments.length;

    const waiting = staffAppointments.filter((a) =>
      ["booked", "waiting"].includes(String(a.status).toLowerCase())
    ).length;

    const serving = staffAppointments.filter(
      (a) => String(a.status).toLowerCase() === "serving"
    ).length;

    const completed = staffAppointments.filter(
      (a) => String(a.status).toLowerCase() === "completed"
    ).length;

    return (
      <main className="dashboard-page">
        <div className="dashboard-container">
          <div className="dashboard-heading">
            <div>
              <span className="eyebrow">STAFF CONTROL PANEL</span>
              <h1>Welcome, {loggedInUser?.name || "Staff"}!</h1>
              <p>
                Check booked appointments and manage patients in the queue.
              </p>
            </div>

            <button
              className="button dashboard-refresh"
              onClick={loadStaffAppointments}
              disabled={staffLoading}
            >
              {staffLoading ? "Loading..." : "↻ Refresh"}
            </button>
          </div>

          <div className="dashboard-stats">
            <article className="dashboard-stat">
              <span className="dashboard-stat-icon">▦</span>
              <span>Total Booked Appointments</span>
              <strong>{total}</strong>
            </article>

            <article className="dashboard-stat">
              <span className="dashboard-stat-icon">◷</span>
              <span>Waiting Patients</span>
              <strong>{waiting}</strong>
            </article>

            <article className="dashboard-stat">
              <span className="dashboard-stat-icon">♡</span>
              <span>Currently Serving</span>
              <strong>{serving}</strong>
            </article>

            <article className="dashboard-stat">
              <span className="dashboard-stat-icon">✓</span>
              <span>Completed Appointments</span>
              <strong>{completed}</strong>
            </article>
          </div>

          <section className="dashboard-panel">
            <div className="dashboard-panel-heading">
              <div>
                <span className="eyebrow">PATIENT QUEUE</span>
                <h2>Patients to Call</h2>
              </div>
            </div>

            {staffMessage && (
              <p className="booking-alert booking-alert-success" role="status">
                {staffMessage}
              </p>
            )}

            {staffError && (
              <p className="booking-alert booking-alert-error" role="alert">
                {staffError}
              </p>
            )}

            {staffLoading ? (
              <p className="dashboard-message">Loading patient appointments...</p>
            ) : staffAppointments.length === 0 ? (
              <div className="dashboard-empty">
                <div className="dashboard-empty-icon">♡</div>
                <h3>No appointments found</h3>
                <p>New patient bookings will appear here.</p>
              </div>
            ) : (
              <div className="appointment-table-wrap">
                <table className="appointment-table">
                  <thead>
                    <tr>
                      <th>Token</th>
                      <th>Patient Name</th>
                      <th>Hospital</th>
                      <th>Department</th>
                      <th>Doctor</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {staffAppointments.map((appointment) => {
                      const status = String(appointment.status).toLowerCase();

                      const updating =
                        updatingAppointmentId === Number(appointment.id);

                      return (
                        <tr key={appointment.id}>
                          <td>
                            <strong className="appointment-token">
                              {appointment.token_number}
                            </strong>
                          </td>

                          <td>
                            <strong>{appointment.patient_name}</strong>
                            <small>{appointment.patient_email}</small>
                          </td>

                          <td>{appointment.hospital_name}</td>
                          <td>{appointment.department_name}</td>
                          <td>{appointment.doctor_name}</td>
                          <td>{appointment.appointment_date}</td>
                          <td>{appointment.appointment_time}</td>

                          <td>
                            <span className={`appointment-status status-${status}`}>
                              {appointment.status}
                            </span>
                          </td>

                          <td>
                            <div
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: "8px",
                                minWidth: "110px",
                              }}
                            >
                              {["booked", "waiting"].includes(status) && (
                                <button
                                  className="button button-small"
                                  disabled={updating}
                                  onClick={() =>
                                    handleStatusUpdate(appointment.id, "serving")
                                  }
                                >
                                  {updating ? "Updating..." : "Call Patient"}
                                </button>
                              )}

                              {status === "serving" && (
                                <button
                                  className="button button-small"
                                  disabled={updating}
                                  onClick={() =>
                                    handleStatusUpdate(appointment.id, "completed")
                                  }
                                >
                                  {updating ? "Updating..." : "Complete"}
                                </button>
                              )}

                              {["completed", "cancelled"].includes(status) && (
                                <span>Finished</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    );
  };

  // APPOINTMENT BOOKING PAGE
  // PATIENT NOTIFICATIONS PAGE
  const NotificationsPage = () => {
    const titles = {
      appointment_booked: "Appointment booked",
      appointment_called: "Your turn has arrived",
      appointment_completed: "Appointment completed",
    };

    const getNotificationIcon = (type) => {
      if (type === "appointment_called") return "◷";
      if (type === "appointment_completed") return "✓";
      return "▣";
    };

    const formatNotificationDate = (value) => {
      if (!value) return "";
      const normalized = String(value).includes("T")
        ? String(value)
        : String(value).replace(" ", "T");
      const date = new Date(normalized);
      if (Number.isNaN(date.getTime())) return String(value);
      return date.toLocaleString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
    };

    return (
      <main className="dashboard-page notifications-page ql-notifications-page">
        <div className="dashboard-container ql-notifications-container">
          <div className="ql-notifications-hero">
            <div className="ql-notifications-heading">
              <span className="eyebrow">PATIENT UPDATES</span>
              <h1>Notifications</h1>
              <p>Important updates about your appointments and queue, all in one place.</p>
            </div>
            <button
              className="button ql-notifications-refresh"
              onClick={loadNotifications}
              disabled={notificationsLoading}
              type="button"
            >
              <span aria-hidden="true">↻</span>
              {notificationsLoading ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          <section className="ql-notifications-panel" aria-label="Your notifications">
            <div className="ql-notifications-panel-head">
              <div>
                <span className="ql-notifications-kicker">YOUR ACTIVITY</span>
                <h2>Notification centre</h2>
                <p>Keep track of the latest activity on your appointments.</p>
              </div>
              <div className="ql-unread-counter" aria-live="polite">
                <span className="ql-unread-dot" />
                <strong>{unreadCount}</strong>
                <span>{unreadCount === 1 ? "unread update" : "unread updates"}</span>
              </div>
            </div>

            {notificationsError && (
              <p className="booking-alert booking-alert-error" role="alert">
                {notificationsError}
              </p>
            )}

            {notificationsLoading ? (
              <div className="ql-notifications-state" role="status">
                <span className="ql-notifications-loader" />
                <h3>Loading your updates</h3>
                <p>Please wait while we fetch your latest notifications.</p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="ql-notifications-state ql-notifications-empty">
                <div className="ql-empty-bell" aria-hidden="true">♧</div>
                <h3>You’re all caught up</h3>
                <p>When there is an update about your appointment, it will appear here.</p>
              </div>
            ) : (
              <div className="ql-notification-list">
                {notifications.map((notification) => {
                  const read = Number(notification.is_read) === 1 || notification.is_read === true;
                  const title = titles[notification.type] || "QueueLess update";
                  const isMarking = markingNotificationId === Number(notification.id);

                  return (
                    <article
                      className={`ql-notification-card ${read ? "is-read" : "is-unread"}`}
                      key={notification.id}
                    >
                      <div className={`ql-notification-symbol ql-symbol-${notification.type || "default"}`} aria-hidden="true">
                        {getNotificationIcon(notification.type)}
                      </div>

                      <div className="ql-notification-main">
                        <div className="ql-notification-title-line">
                          <h3>{title}</h3>
                          <span className={`ql-notification-status ${read ? "status-read" : "status-new"}`}>
                            {read ? "Read" : "New"}
                          </span>
                        </div>
                        <p className="ql-notification-message">{notification.message}</p>
                        <div className="ql-notification-meta">
                          <span className="ql-notification-time-icon" aria-hidden="true">◷</span>
                          <time>{formatNotificationDate(notification.created_at)}</time>
                        </div>
                      </div>

                      {!read && (
                        <button
                          className="ql-mark-read-button"
                          type="button"
                          onClick={() => handleMarkNotificationRead(notification.id)}
                          disabled={isMarking}
                        >
                          {isMarking ? "Saving..." : "Mark as read"}
                        </button>
                      )}
                    </article>
                  );
                })}
              </div>
            )}

            <div className="ql-notifications-footer">
              <button className="text-link" type="button" onClick={() => goTo("dashboard")}>
                ← Back to Dashboard
              </button>
              <span>QueueLess · Keeping you informed</span>
            </div>
          </section>
        </div>
      </main>
    );
  };

  const BookingPage = () => (
    <main className="dashboard-page booking-page">
      <div className="dashboard-container">
        <button className="text-link" onClick={() => goTo("dashboard")}>
          ← Back to Dashboard
        </button>

        <section className="booking-card">
          <span className="eyebrow">NEW APPOINTMENT</span>
          <h1>Book an Appointment</h1>

          <p className="booking-intro">
            Choose your hospital, department, doctor and a convenient visit time.
          </p>

          {bookingError && (
            <p className="booking-alert booking-alert-error" role="alert">
              {bookingError}
            </p>
          )}

          {bookingMessage && (
            <p className="booking-alert booking-alert-success" role="status">
              {bookingMessage}
            </p>
          )}

          {bookingConfirmation ? (
            <div className="booking-confirmation">
              <div className="confirmation-check">✓</div>
              <h2>Appointment Confirmed!</h2>
              <p>Your appointment has been successfully booked.</p>

              <div className="confirmation-token">
                <span>Your Token Number</span>
                <strong>{bookingConfirmation.token_number}</strong>
              </div>

              <div className="confirmation-details">
                <div>
                  <span>Date</span>
                  <strong>{bookingConfirmation.appointment_date}</strong>
                </div>
                <div>
                  <span>Time</span>
                  <strong>{bookingConfirmation.appointment_time}</strong>
                </div>
              </div>

              <button
                className="button"
                onClick={() => {
                  setBookingConfirmation(null);
                  setBookingMessage("");
                  setSelectedHospital("");
                  setSelectedDepartment("");
                  setSelectedDoctor("");
                  setAppointmentDate("");
                  setAppointmentTime("");
                  goTo("dashboard");
                }}
              >
                View My Appointments
              </button>

              <button
                className="booking-another"
                onClick={() => {
                  setBookingConfirmation(null);
                  setBookingMessage("");
                  setSelectedHospital("");
                  setSelectedDepartment("");
                  setSelectedDoctor("");
                  setAppointmentDate("");
                  setAppointmentTime("");
                }}
              >
                Book another appointment
              </button>
            </div>
          ) : (
            <form className="booking-form" onSubmit={handleBooking}>
              <label>
                Hospital
                <select
                  value={selectedHospital}
                  onChange={(e) => {
                    setSelectedHospital(e.target.value);
                    setBookingError("");
                    setBookingMessage("");
                    setBookingConfirmation(null);
                  }}
                  required
                >
                  <option value="">Select hospital</option>
                  {hospitals.map((h) => (
                    <option key={h.id} value={h.id}>{h.name}</option>
                  ))}
                </select>
              </label>

              <label>
                Department
                <select
                  value={selectedDepartment}
                  onChange={(e) => {
                    setSelectedDepartment(e.target.value);
                    setSelectedDoctor("");
                    setBookingError("");
                    setBookingMessage("");
                  }}
                  required
                >
                  <option value="">Select department</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </label>

              <label>
                Doctor
                <select
                  value={selectedDoctor}
                  onChange={(e) => {
                    setSelectedDoctor(e.target.value);
                    setBookingError("");
                    setBookingMessage("");
                  }}
                  required
                  disabled={!selectedDepartment}
                >
                  <option value="">Select doctor</option>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                      {d.specialization ? ` - ${d.specialization}` : ""}
                    </option>
                  ))}
                </select>
              </label>

              <div className="booking-fields-row">
                <label>
                  Appointment Date
                  <input
                    type="date"
                    value={appointmentDate}
                    min={new Date().toLocaleDateString("en-CA")}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    required
                  />
                </label>

                <label>
                  Appointment Time
                  <input
                    type="time"
                    value={appointmentTime}
                    onChange={(e) => setAppointmentTime(e.target.value)}
                    required
                  />
                </label>
              </div>

              <button
                className="button booking-submit"
                type="submit"
                disabled={bookingLoading || hospitals.length === 0}
              >
                {bookingLoading ? "Booking..." : "Confirm Appointment →"}
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );

  // LOGIN AND SIGNUP
  const AuthPage = ({ signup = false }) => (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-icon">♡</div>

        <span className="eyebrow">
          {signup ? "JOIN QUEUELESS" : "WELCOME BACK"}
        </span>

        <h1>
          {signup ? (
            <>Create your <span>account.</span></>
          ) : (
            <>Login to <span>QueueLess</span></>
          )}
        </h1>

        <p>
          {signup
            ? "Create an account to manage your healthcare appointments."
            : "Enter your details to continue to your account."}
        </p>

        <form onSubmit={(event) => handleSubmit(event, signup)}>
          {signup && (
            <label>
              Full Name
              <input
                type="text"
                name="full_name"
                placeholder="Enter your full name"
                required
              />
            </label>
          )}

          <label>
            Email Address
            <input
              type="email"
              name="email"
              placeholder="Enter your email address"
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              required
              minLength={signup ? 8 : 1}
            />
          </label>

          {signup && (
            <label>
              Confirm Password
              <input
                type="password"
                name="confirm_password"
                placeholder="Confirm your password"
                required
                minLength={8}
              />
            </label>
          )}

          {authMessage && (
            <p
              role="alert"
              style={{
                color: authMessageType === "success" ? "#176B3A" : "#B42318",
                backgroundColor: authMessageType === "success" ? "#E8F5EC" : "#FDECEC",
                padding: "12px 14px",
                borderRadius: "8px",
                fontWeight: 600,
                fontSize: "14px",
                lineHeight: 1.5,
                margin: "12px 0",
              }}
            >
              {authMessage}
            </p>
          )}

          <button className="button auth-submit" type="submit" disabled={isLoading}>
            {isLoading ? "Please wait..." : signup ? "Create Account" : "Login"}
            {!isLoading && <span> →</span>}
          </button>
        </form>

        <div className="auth-switch">
          {signup ? "Already have an account?" : "Don't have an account?"}
          <button onClick={() => goTo(signup ? "login" : "signup")}>
            {signup ? "Login" : "Sign Up"}
          </button>
        </div>

        <button className="back-home" onClick={() => goTo("home")}>
          ← Back to home
        </button>
      </section>
    </main>
  );

  // MAIN APP
  return (
    <div className="app">
      <Navbar />

      {activePage === "home" && <HomePage />}
      {activePage === "services" && <ServicesPage />}
      {activePage === "about" && <AboutPage />}

      {activePage === "notifications" && loggedInUser && !isStaff && <NotificationsPage />}

      {!loggedInUser && activePage === "login" && <AuthPage />}
      {!loggedInUser && activePage === "signup" && <AuthPage signup />}

      {/* PATIENT CAN ONLY OPEN PATIENT DASHBOARD */}
      {activePage === "dashboard" && loggedInUser && !isStaff && (
        <DashboardPage />
      )}

      {/* ONLY PATIENT CAN OPEN BOOKING PAGE */}
      {activePage === "book-appointment" && loggedInUser && !isStaff && (
        <BookingPage />
      )}

      {/* ONLY STAFF CAN OPEN STAFF DASHBOARD */}
      {activePage === "staff-dashboard" && loggedInUser && isStaff && (
        <StaffDashboard />
      )}

      <Footer />
    </div>
  );
}

export default App;
