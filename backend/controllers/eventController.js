import { supabase } from "../utils/supabaseClient.js";
import { getRecommendedEvents } from "../services/eventRecommendationService.js";

export const createEvent = async (req, res) => {
  try {
    const { title, description, event_date, location, max_participants, image_url, link_url } =
      req.body;

    // Validate required fields
    if (!title || !description || !event_date || !location || !max_participants) {
      return res.status(400).json({ 
        error: "Missing required fields: title, description, event_date, location, max_participants" 
      });
    }

    // Validate max_participants is a number
    const maxParticipants = parseInt(max_participants);
    if (isNaN(maxParticipants) || maxParticipants < 1) {
      return res.status(400).json({ error: "max_participants must be a positive number" });
    }

    // Validate date format
    const eventDate = new Date(event_date);
    if (isNaN(eventDate.getTime())) {
      return res.status(400).json({ error: "Invalid date format" });
    }

    const { data, error } = await supabase
      .from("events")
      .insert({
        organizer_id: req.user.id,
        title,
        description,
        event_date: eventDate.toISOString(),
        location,
        max_participants: maxParticipants,
        image_url: image_url || null,
        link_url: link_url || null,
      })
      .select()
      .single();

    if (error) {
      console.error("Supabase error creating event:", error);
      return res.status(400).json({ error: error.message });
    }

    res.json(data);
  } catch (error) {
    console.error("Error in createEvent:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getEvents = async (req, res) => {
  const { data, error } = await supabase
    .from("events")
    .select("*, users(*)")
    .order("event_date", { ascending: true });

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
};

export const getRecommendedEventsForUser = async (req, res) => {
  try {
    const recommendations = await getRecommendedEvents(req.user.id);
    res.json(recommendations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const applyToEvent = async (req, res) => {
  const { id } = req.params;

  const { data, error } = await supabase
    .from("event_applications")
    .insert({ event_id: id, user_id: req.user.id, status: "pending" })
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
};

export const updateApplicationStatus = async (req, res) => {
  const { id, userId } = req.params;
  const { status } = req.body;

  const { data: event } = await supabase
    .from("events")
    .select("organizer_id")
    .eq("id", id)
    .single();

  if (event.organizer_id !== req.user.id) {
    return res.status(403).json({ error: "Not authorized" });
  }

  const { data, error } = await supabase
    .from("event_applications")
    .update({ status })
    .eq("event_id", id)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
};
