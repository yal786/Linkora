import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Navbar from "../components/Navbar";
import "./Events.css";

const Events = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [recommendedEvents, setRecommendedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [appliedEvents, setAppliedEvents] = useState([]);
  const [activeTab, setActiveTab] = useState("all"); // "all" or "recommended"
  const [newEvent, setNewEvent] = useState({
    title: "",
    description: "",
    event_date: "",
    location: "",
    max_participants: "",
    image_url: "",
    link_url: "",
  });

  useEffect(() => {
    fetchEvents();
    fetchRecommendedEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await api.get("/events");
      setEvents(response.data);
    } catch (error) {
      console.error("Error fetching events:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecommendedEvents = async () => {
    try {
      const response = await api.get("/events/recommended");
      setRecommendedEvents(response.data);
    } catch (error) {
      console.error("Error fetching recommended events:", error);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!newEvent.title || !newEvent.description || !newEvent.event_date || 
        !newEvent.location || !newEvent.max_participants) {
      alert("Please fill in all required fields");
      return;
    }

    try {
      // Convert datetime-local to ISO format for Supabase
      const eventDate = new Date(newEvent.event_date).toISOString();
      
      const response = await api.post("/events", {
        title: newEvent.title,
        description: newEvent.description,
        event_date: eventDate,
        location: newEvent.location,
        max_participants: parseInt(newEvent.max_participants),
        image_url: newEvent.image_url || null,
        link_url: newEvent.link_url || null,
      });

      console.log("Event created successfully:", response.data);
      
      setShowCreateModal(false);
      setNewEvent({
        title: "",
        description: "",
        event_date: "",
        location: "",
        max_participants: "",
        image_url: "",
        link_url: "",
      });
      
      // Refresh events list
      await fetchEvents();
      await fetchRecommendedEvents();
      
      alert("Event created successfully!");
    } catch (error) {
      console.error("Error creating event:", error);
      console.error("Error details:", error.response?.data);
      alert(`Failed to create event: ${error.response?.data?.error || error.message}`);
    }
  };

  const handleApplyToEvent = async (eventId) => {
    try {
      await api.post(`/events/${eventId}/apply`);
      setAppliedEvents([...appliedEvents, eventId]);
      alert("Application submitted successfully!");
    } catch (error) {
      console.error("Error applying to event:", error);
      alert(error.response?.data?.error || "Failed to apply");
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const isUpcoming = (dateString) => {
    return new Date(dateString) > new Date();
  };

  return (
    <div className="events-page">
      <Navbar />
      <div className="events-container">
        <div className="events-header">
          <h1>Events</h1>
          <button className="create-btn" onClick={() => setShowCreateModal(true)}>
            + Create Event
          </button>
        </div>

        <div className="events-tabs">
          <button
            className={`tab-btn ${activeTab === "all" ? "active" : ""}`}
            onClick={() => setActiveTab("all")}
          >
            All Events
          </button>
          <button
            className={`tab-btn ${activeTab === "recommended" ? "active" : ""}`}
            onClick={() => setActiveTab("recommended")}
          >
            🎯 Recommended for You
          </button>
        </div>

        {loading ? (
          <div className="loading">Loading events...</div>
        ) : activeTab === "all" ? (
          events.length === 0 ? (
            <div className="no-events">No events yet. Create the first one!</div>
          ) : (
            <div className="events-list">
              {events.map((event) => (
                <div key={event.id} className="event-card">
                  <div className="event-header">
                    <div className="event-date-badge">
                      <div className="month">
                        {new Date(event.event_date).toLocaleDateString("en-US", {
                          month: "short",
                        })}
                      </div>
                      <div className="day">
                        {new Date(event.event_date).getDate()}
                      </div>
                    </div>
                    <div className="event-info">
                      <h3>{event.title}</h3>
                      <p className="event-organizer">
                        By {event.users?.name} • {event.location}
                      </p>
                    </div>
                    {isUpcoming(event.event_date) && (
                      <span className="upcoming-badge">Upcoming</span>
                    )}
                  </div>

                  <p className="event-description">{event.description}</p>

                  {event.image_url && (
                    <div className="event-image">
                      <img src={event.image_url} alt={event.title} />
                    </div>
                  )}

                  {event.link_url && (
                    <a
                      href={event.link_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="event-link"
                    >
                      🔗 Event Link
                    </a>
                  )}

                  <div className="event-details">
                    <div className="detail-item">
                      <span className="icon">📅</span>
                      <span>{formatDate(event.event_date)}</span>
                    </div>
                    <div className="detail-item">
                      <span className="icon">📍</span>
                      <span>{event.location}</span>
                    </div>
                    <div className="detail-item">
                      <span className="icon">👥</span>
                      <span>Max {event.max_participants} participants</span>
                    </div>
                  </div>

                  {event.organizer_id !== user.id && isUpcoming(event.event_date) && (
                    <button
                      className="apply-btn"
                      onClick={() => handleApplyToEvent(event.id)}
                      disabled={appliedEvents.includes(event.id)}
                    >
                      {appliedEvents.includes(event.id) ? "✓ Applied" : "Apply Now"}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )
        ) : (
          recommendedEvents.length === 0 ? (
            <div className="no-events">No recommendations yet. Complete your profile to get personalized suggestions!</div>
          ) : (
            <div className="events-list">
              {recommendedEvents.map((event) => (
                <div key={event.id} className="event-card recommended">
                  <div className="recommendation-badge">
                    🎯 {Math.round(event.recommendation_score * 10)}% Match
                  </div>
                  <div className="event-header">
                    <div className="event-date-badge">
                      <div className="month">
                        {new Date(event.event_date).toLocaleDateString("en-US", {
                          month: "short",
                        })}
                      </div>
                      <div className="day">
                        {new Date(event.event_date).getDate()}
                      </div>
                    </div>
                    <div className="event-info">
                      <h3>{event.title}</h3>
                      <p className="event-organizer">
                        By {event.users?.name} • {event.location}
                      </p>
                    </div>
                    {isUpcoming(event.event_date) && (
                      <span className="upcoming-badge">Upcoming</span>
                    )}
                  </div>

                  {event.shared_skills && event.shared_skills.length > 0 && (
                    <div className="match-reason">
                      💡 Shared skills: {event.shared_skills.join(", ")}
                    </div>
                  )}

                  <p className="event-description">{event.description}</p>

                  {event.image_url && (
                    <div className="event-image">
                      <img src={event.image_url} alt={event.title} />
                    </div>
                  )}

                  {event.link_url && (
                    <a
                      href={event.link_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="event-link"
                    >
                      🔗 Event Link
                    </a>
                  )}

                  <div className="event-details">
                    <div className="detail-item">
                      <span className="icon">📅</span>
                      <span>{formatDate(event.event_date)}</span>
                    </div>
                    <div className="detail-item">
                      <span className="icon">📍</span>
                      <span>{event.location}</span>
                    </div>
                    <div className="detail-item">
                      <span className="icon">👥</span>
                      <span>Max {event.max_participants} participants</span>
                    </div>
                    {event.days_until !== undefined && (
                      <div className="detail-item">
                        <span className="icon">⏰</span>
                        <span>In {event.days_until} days</span>
                      </div>
                    )}
                  </div>

                  {event.organizer_id !== user.id && isUpcoming(event.event_date) && (
                    <button
                      className="apply-btn"
                      onClick={() => handleApplyToEvent(event.id)}
                      disabled={appliedEvents.includes(event.id)}
                    >
                      {appliedEvents.includes(event.id) ? "✓ Applied" : "Apply Now"}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )
        )}

        {showCreateModal && (
          <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2>Create Event</h2>
              <form onSubmit={handleCreateEvent}>
                <div className="form-group">
                  <label>Event Title *</label>
                  <input
                    type="text"
                    value={newEvent.title}
                    onChange={(e) =>
                      setNewEvent({ ...newEvent, title: e.target.value })
                    }
                    required
                    placeholder="e.g., Hackathon 2026"
                  />
                </div>
                <div className="form-group">
                  <label>Description *</label>
                  <textarea
                    value={newEvent.description}
                    onChange={(e) =>
                      setNewEvent({ ...newEvent, description: e.target.value })
                    }
                    required
                    rows="4"
                    placeholder="Describe your event..."
                  />
                </div>
                <div className="form-group">
                  <label>Date & Time *</label>
                  <input
                    type="datetime-local"
                    value={newEvent.event_date}
                    onChange={(e) =>
                      setNewEvent({ ...newEvent, event_date: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Location *</label>
                  <input
                    type="text"
                    value={newEvent.location}
                    onChange={(e) =>
                      setNewEvent({ ...newEvent, location: e.target.value })
                    }
                    required
                    placeholder="e.g., Tech Hub, Building A"
                  />
                </div>
                <div className="form-group">
                  <label>Max Participants *</label>
                  <input
                    type="number"
                    value={newEvent.max_participants}
                    onChange={(e) =>
                      setNewEvent({
                        ...newEvent,
                        max_participants: e.target.value,
                      })
                    }
                    required
                    min="1"
                    placeholder="e.g., 50"
                  />
                </div>
                <div className="form-group">
                  <label>Image URL (optional)</label>
                  <input
                    type="url"
                    value={newEvent.image_url}
                    onChange={(e) =>
                      setNewEvent({ ...newEvent, image_url: e.target.value })
                    }
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
                <div className="form-group">
                  <label>Event Link (optional)</label>
                  <input
                    type="url"
                    value={newEvent.link_url}
                    onChange={(e) =>
                      setNewEvent({ ...newEvent, link_url: e.target.value })
                    }
                    placeholder="https://example.com/event-details"
                  />
                </div>
                <div className="modal-actions">
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => setShowCreateModal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="submit-btn">
                    Create Event
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Events;
