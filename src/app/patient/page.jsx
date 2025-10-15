"use client";

import { useState, useEffect } from "react";
import api from "@/lib/axios";
import "@/styles/Patient.css";

export default function PatientDashboard() {
  const [user, setUser] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [loading, setLoading] = useState(true);

  const [newAppointment, setNewAppointment] = useState({
    doctorId: "",
    date: "",
    time: "",
    reason: "",
    notes: ""
  });

  const [profileData, setProfileData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    address: "",
    emergencyContact: "",
    medicalHistory: ""
  });

  // Fetch user data and appointments
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get user profile
        const userRes = await api.get("/auth/profile");
        if (userRes.data.success) {
          setUser(userRes.data.data);
          setProfileData({
            firstName: userRes.data.data.firstName || "",
            lastName: userRes.data.data.lastName || "",
            email: userRes.data.data.email || "",
            phone: userRes.data.data.phone || "",
            dateOfBirth: userRes.data.data.dateOfBirth || "",
            address: userRes.data.data.address || "",
            emergencyContact: userRes.data.data.emergencyContact || "",
            medicalHistory: userRes.data.data.medicalHistory || ""
          });
        }

        // Get appointments
        const appointmentsRes = await api.get("/patient/appointments");
        if (appointmentsRes.data.success) {
          setAppointments(appointmentsRes.data.data);
        }

        // Get doctors for booking
        const doctorsRes = await api.get("/patient/doctors");
        if (doctorsRes.data.success) {
          setDoctors(doctorsRes.data.data);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        setMessage("Error loading dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Book new appointment
  const handleBookAppointment = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/patient/appointments", newAppointment);
      if (res.data.success) {
        setMessage("Appointment booked successfully!");
        setAppointments(prev => [res.data.data, ...prev]);
        setNewAppointment({
          doctorId: "",
          date: "",
          time: "",
          reason: "",
          notes: ""
        });
      } else {
        setMessage(res.data.message || "Failed to book appointment");
      }
    } catch (error) {
      console.error("Booking error:", error);
      setMessage("Error booking appointment");
    }
  };

  // Cancel appointment
  const handleCancelAppointment = async (appointmentId) => {
    if (!confirm("Are you sure you want to cancel this appointment?")) return;

    try {
      const res = await api.delete(`/patient/appointments/${appointmentId}`);
      if (res.data.success) {
        setMessage("Appointment cancelled successfully!");
        setAppointments(prev => prev.filter(apt => apt.id !== appointmentId));
      } else {
        setMessage(res.data.message || "Failed to cancel appointment");
      }
    } catch (error) {
      console.error("Cancel error:", error);
      setMessage("Error cancelling appointment");
    }
  };

  // Update profile
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put("/patient/profile", profileData);
      if (res.data.success) {
        setMessage("Profile updated successfully!");
        setUser(res.data.data);
      } else {
        setMessage(res.data.message || "Failed to update profile");
      }
    } catch (error) {
      console.error("Profile update error:", error);
      setMessage("Error updating profile");
    }
  };

  if (loading) {
    return (
      <div className="patient-container">
        <div className="loading">Loading your dashboard...</div>
      </div>
    );
  }

  return (
    <div className="patient-container">
      <header className="patient-header">
        <h1>Patient Dashboard</h1>
        <div className="user-info">
          <span>Welcome, {user?.firstName || user?.username || "Patient"}!</span>
          <button 
            className="logout-btn"
            onClick={() => {
              localStorage.removeItem("token");
              window.location.href = "/auth/login";
            }}
          >
            Logout
          </button>
        </div>
      </header>

      <nav className="patient-nav">
        <button 
          className={activeTab === "dashboard" ? "active" : ""}
          onClick={() => setActiveTab("dashboard")}
        >
          Dashboard
        </button>
        <button 
          className={activeTab === "appointments" ? "active" : ""}
          onClick={() => setActiveTab("appointments")}
        >
          Appointments
        </button>
        <button 
          className={activeTab === "profile" ? "active" : ""}
          onClick={() => setActiveTab("profile")}
        >
          Profile
        </button>
        <button 
          className={activeTab === "book" ? "active" : ""}
          onClick={() => setActiveTab("book")}
        >
          Book Appointment
        </button>
      </nav>

      <main className="patient-main">
        {message && (
          <div className="message">
            {message}
            <button onClick={() => setMessage("")}>×</button>
          </div>
        )}

        {/* Dashboard Tab */}
        {activeTab === "dashboard" && (
          <div className="dashboard-content">
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Upcoming Appointments</h3>
                <div className="stat-number">
                  {appointments.filter(apt => 
                    new Date(apt.date) >= new Date() && apt.status === 'scheduled'
                  ).length}
                </div>
              </div>
              <div className="stat-card">
                <h3>Total Appointments</h3>
                <div className="stat-number">{appointments.length}</div>
              </div>
              <div className="stat-card">
                <h3>Completed</h3>
                <div className="stat-number">
                  {appointments.filter(apt => apt.status === 'completed').length}
                </div>
              </div>
            </div>

            <div className="recent-appointments">
              <h2>Recent Appointments</h2>
              {appointments.length === 0 ? (
                <p className="no-data">No appointments found. Book your first appointment!</p>
              ) : (
                <div className="appointment-list">
                  {appointments.slice(0, 5).map(appointment => (
                    <div key={appointment.id} className="appointment-card">
                      <div className="appointment-info">
                        <h4>{appointment.doctor?.firstName} {appointment.doctor?.lastName}</h4>
                        <p>{new Date(appointment.date).toLocaleDateString()} at {appointment.time}</p>
                        <p className="reason">{appointment.reason}</p>
                      </div>
                      <div className="appointment-status">
                        <span className={`status ${appointment.status}`}>
                          {appointment.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Appointments Tab */}
        {activeTab === "appointments" && (
          <div className="appointments-content">
            <h2>My Appointments</h2>
            {appointments.length === 0 ? (
              <p className="no-data">No appointments found.</p>
            ) : (
              <div className="appointments-table">
                <table>
                  <thead>
                    <tr>
                      <th>Doctor</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Reason</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map(appointment => (
                      <tr key={appointment.id}>
                        <td>{appointment.doctor?.firstName} {appointment.doctor?.lastName}</td>
                        <td>{new Date(appointment.date).toLocaleDateString()}</td>
                        <td>{appointment.time}</td>
                        <td>{appointment.reason}</td>
                        <td>
                          <span className={`status ${appointment.status}`}>
                            {appointment.status}
                          </span>
                        </td>
                        <td>
                          {appointment.status === 'scheduled' && (
                            <button 
                              className="cancel-btn"
                              onClick={() => handleCancelAppointment(appointment.id)}
                            >
                              Cancel
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Profile Tab */}
        {activeTab === "profile" && (
          <div className="profile-content">
            <h2>My Profile</h2>
            <form onSubmit={handleUpdateProfile} className="profile-form">
              <div className="form-row">
                <div className="form-group">
                  <label>First Name</label>
                  <input
                    type="text"
                    value={profileData.firstName}
                    onChange={(e) => setProfileData({...profileData, firstName: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Last Name</label>
                  <input
                    type="text"
                    value={profileData.lastName}
                    onChange={(e) => setProfileData({...profileData, lastName: e.target.value})}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={profileData.email}
                    onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input
                    type="tel"
                    value={profileData.phone}
                    onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Date of Birth</label>
                <input
                  type="date"
                  value={profileData.dateOfBirth}
                  onChange={(e) => setProfileData({...profileData, dateOfBirth: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Address</label>
                <textarea
                  value={profileData.address}
                  onChange={(e) => setProfileData({...profileData, address: e.target.value})}
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label>Emergency Contact</label>
                <input
                  type="text"
                  value={profileData.emergencyContact}
                  onChange={(e) => setProfileData({...profileData, emergencyContact: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Medical History</label>
                <textarea
                  value={profileData.medicalHistory}
                  onChange={(e) => setProfileData({...profileData, medicalHistory: e.target.value})}
                  rows="4"
                  placeholder="Please list any medical conditions, allergies, or medications..."
                />
              </div>

              <button type="submit" className="update-btn">Update Profile</button>
            </form>
          </div>
        )}

        {/* Book Appointment Tab */}
        {activeTab === "book" && (
          <div className="book-content">
            <h2>Book New Appointment</h2>
            <form onSubmit={handleBookAppointment} className="booking-form">
              <div className="form-group">
                <label>Select Doctor</label>
                <select
                  value={newAppointment.doctorId}
                  onChange={(e) => setNewAppointment({...newAppointment, doctorId: e.target.value})}
                  required
                >
                  <option value="">Choose a doctor...</option>
                  {doctors.map(doctor => (
                    <option key={doctor.id} value={doctor.id}>
                      Dr. {doctor.firstName} {doctor.lastName} - {doctor.specialization}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Date</label>
                  <input
                    type="date"
                    value={newAppointment.date}
                    onChange={(e) => setNewAppointment({...newAppointment, date: e.target.value})}
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Time</label>
                  <select
                    value={newAppointment.time}
                    onChange={(e) => setNewAppointment({...newAppointment, time: e.target.value})}
                    required
                  >
                    <option value="">Select time...</option>
                    <option value="09:00">9:00 AM</option>
                    <option value="10:00">10:00 AM</option>
                    <option value="11:00">11:00 AM</option>
                    <option value="12:00">12:00 PM</option>
                    <option value="14:00">2:00 PM</option>
                    <option value="15:00">3:00 PM</option>
                    <option value="16:00">4:00 PM</option>
                    <option value="17:00">5:00 PM</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Reason for Visit</label>
                <input
                  type="text"
                  value={newAppointment.reason}
                  onChange={(e) => setNewAppointment({...newAppointment, reason: e.target.value})}
                  placeholder="Brief description of your symptoms or reason for visit"
                  required
                />
              </div>

              <div className="form-group">
                <label>Additional Notes</label>
                <textarea
                  value={newAppointment.notes}
                  onChange={(e) => setNewAppointment({...newAppointment, notes: e.target.value})}
                  rows="3"
                  placeholder="Any additional information you'd like to share..."
                />
              </div>

              <button type="submit" className="book-btn">Book Appointment</button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
