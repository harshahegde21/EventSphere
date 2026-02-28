const Event = require('../models/Event');
const Registration = require('../models/Registration');

// @desc    Get all events
// @route   GET /api/events
// @access  Public
const getEvents = async (req, res, next) => {
  try {
    const events = await Event.find().sort({ date: 1 }).lean();

    // Attach registration count and remaining spots to each event
    const eventsWithSpots = await Promise.all(
      events.map(async (event) => {
        const registeredCount = await Registration.countDocuments({ eventId: event._id });
        return {
          ...event,
          registeredCount,
          remainingSpots: event.capacity - registeredCount
        };
      })
    );

    res.status(200).json(eventsWithSpots);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
const getEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).lean();
    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    const registeredCount = await Registration.countDocuments({ eventId: event._id });

    res.status(200).json({
      ...event,
      registeredCount,
      remainingSpots: event.capacity - registeredCount
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create an event
// @route   POST /api/events
// @access  Public (Admin conceptually)
const createEvent = async (req, res, next) => {
  try {
    const { title, description, date, venue, capacity } = req.body;

    if (!title || !description || !date || !venue || !capacity) {
      res.status(400);
      throw new Error('Please include all fields');
    }

    const eventData = {
      title,
      description,
      date,
      venue,
      capacity: Number(capacity)
    };

    if (req.file) {
      // Save relative path for frontend to use
      eventData.imageUrl = `/uploads/${req.file.filename}`;
    }

    const event = await Event.create(eventData);

    res.status(201).json(event);
  } catch (error) {
    next(error);
  }
};

// @desc    Update an event
// @route   PUT /api/events/:id
// @access  Public (Admin conceptually)
const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    const updateData = { ...req.body };
    if (updateData.capacity) {
      updateData.capacity = Number(updateData.capacity);
    }
    
    if (req.file) {
      updateData.imageUrl = `/uploads/${req.file.filename}`;
    }

    const updatedEvent = await Event.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json(updatedEvent);
  } catch (error) {
    next(error);
  }
};

// @desc    Register for an event
// @route   POST /api/events/:id/register
// @access  Public
const registerForEvent = async (req, res, next) => {
  try {
    const { studentName, email } = req.body;
    const eventId = req.params.id;

    if (!studentName || !email) {
      res.status(400);
      throw new Error('Please include all fields');
    }

    const event = await Event.findById(eventId);
    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    // Check capacity
    const registrationCount = await Registration.countDocuments({ eventId });
    if (registrationCount >= event.capacity) {
      res.status(400);
      throw new Error('Event is at full capacity');
    }
    
    // Check if already registered
    const exists = await Registration.findOne({ eventId, email });
    if(exists) {
        res.status(400);
        throw new Error('Already registered with this email');
    }

    // Generate unique ticket number
    const crypto = require('crypto');
    const ticketNumber = `TKT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    const registration = await Registration.create({
      eventId,
      studentName,
      email,
      ticketNumber
    });

    res.status(201).json(registration);
  } catch (error) {
    next(error);
  }
};

// @desc    Get registrations for an event
// @route   GET /api/events/:id/registrations
// @access  Public (Admin conceptually)
const getEventRegistrations = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    const registrations = await Registration.find({ eventId: req.params.id }).sort({ createdAt: -1 });
    res.status(200).json(registrations);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all registrations (Admin only)
// @route   GET /api/events/registrations/all
// @access  Private (Admin only)
const getAllRegistrations = async (req, res, next) => {
  try {
    const registrations = await Registration.find()
      .populate('eventId', 'title')
      .sort({ createdAt: -1 });
    res.status(200).json(registrations);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an event
// @route   DELETE /api/events/:id
// @access  Public (Admin conceptually)
const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    // Delete associated image if it exists
    if (event.imageUrl) {
      const fs = require('fs');
      const path = require('path');
      const imagePath = path.join(__dirname, '..', event.imageUrl);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    // Delete all registrations for this event
    await Registration.deleteMany({ eventId: req.params.id });

    await event.deleteOne();

    res.status(200).json({ message: 'Event removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEvents,
  getEvent,
  createEvent,
  updateEvent,
  registerForEvent,
  getEventRegistrations,
  deleteEvent,
  getAllRegistrations
};
