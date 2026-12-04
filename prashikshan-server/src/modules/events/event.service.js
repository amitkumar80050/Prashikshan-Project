const mongoose = require('mongoose');
const Event = require('../../models/Event');
const EventRegistration = require('../../models/EventRegistration');
const EventFeedback = require('../../models/EventFeedback');
const User = require('../../models/User');
const ApiError = require('../../shared/ApiError');
const notificationService = require('../notifications/notification.service');
const certificateService = require('../certificates/certificate.service');
const logger = require('../../config/logger');

/**
 * Create a new Event, Webinar, Workshop, or Hackathon
 */
exports.createEvent = async (data, user) => {
  const {
    title,
    description,
    type = 'event',
    category = 'technical',
    mode = 'online',
    location = '',
    meetingLink = '',
    bannerUrl = '',
    speakers = [],
    startDate,
    endDate,
    durationMinutes = 60,
    capacity = 100,
    registrationDeadline,
    tags = [],
    prerequisites = [],
    certificateEligible = true,
    status = 'published',
  } = data;

  if (!title || !description || !startDate || !endDate) {
    throw ApiError.badRequest('Title, description, startDate, and endDate are required.');
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    throw ApiError.badRequest('Invalid start or end date format.');
  }

  if (end < start) {
    throw ApiError.badRequest('End date must be after start date.');
  }

  const event = await Event.create({
    title,
    description,
    type,
    category,
    mode,
    location,
    meetingLink,
    bannerUrl,
    speakers,
    startDate: start,
    endDate: end,
    durationMinutes: Number(durationMinutes) || 60,
    capacity: Number(capacity) >= 0 ? Number(capacity) : 100,
    registrationDeadline: registrationDeadline ? new Date(registrationDeadline) : null,
    tags: Array.isArray(tags) ? tags : [],
    prerequisites: Array.isArray(prerequisites) ? prerequisites : [],
    certificateEligible: Boolean(certificateEligible),
    status,
    organizer: user._id,
    organizerModel: 'User',
  });

  return event;
};

/**
 * List events with query filters and pagination
 */
exports.listEvents = async (query = {}, currentUser = null) => {
  const {
    type,
    category,
    mode,
    status = 'published',
    search,
    timeframe, // 'upcoming', 'past', 'live'
    page = 1,
    limit = 12,
  } = query;

  const filter = {};

  if (type && type !== 'all') {
    filter.type = type;
  }
  if (category && category !== 'all') {
    filter.category = category;
  }
  if (mode && mode !== 'all') {
    filter.mode = mode;
  }
  if (status && status !== 'all') {
    filter.status = status;
  }

  const now = new Date();
  if (timeframe === 'upcoming') {
    filter.endDate = { $gte: now };
  } else if (timeframe === 'past') {
    filter.endDate = { $lt: now };
  } else if (timeframe === 'live') {
    filter.startDate = { $lte: now };
    filter.endDate = { $gte: now };
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { title: regex },
      { description: regex },
      { tags: regex },
      { 'speakers.name': regex },
      { location: regex },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * pageSize;

  const [events, total] = await Promise.all([
    Event.find(filter)
      .populate('organizer', 'firstName lastName email avatar role')
      .sort({ startDate: 1, createdAt: -1 })
      .skip(skip)
      .limit(pageSize)
      .lean(),
    Event.countDocuments(filter),
  ]);

  // If currentUser is provided, annotate with registration status
  let userRegistrationsMap = {};
  if (currentUser && events.length > 0) {
    const eventIds = events.map((e) => e._id);
    const regs = await EventRegistration.find({
      event: { $in: eventIds },
      user: currentUser._id,
      status: { $ne: 'cancelled' },
    }).lean();

    regs.forEach((r) => {
      userRegistrationsMap[r.event.toString()] = r;
    });
  }

  const enrichedEvents = events.map((evt) => ({
    ...evt,
    isRegistered: Boolean(userRegistrationsMap[evt._id.toString()]),
    userRegistration: userRegistrationsMap[evt._id.toString()] || null,
  }));

  return {
    events: enrichedEvents,
    pagination: {
      total,
      page: pageNum,
      limit: pageSize,
      pages: Math.ceil(total / pageSize) || 1,
    },
  };
};

/**
 * Get Event by ID with full details & registration status
 */
exports.getEventById = async (eventId, currentUser = null) => {
  if (!mongoose.Types.ObjectId.isValid(eventId)) {
    throw ApiError.badRequest('Invalid event ID format.');
  }

  const event = await Event.findById(eventId)
    .populate('organizer', 'firstName lastName email avatar role college company')
    .lean();

  if (!event) {
    throw ApiError.notFound('Event not found.');
  }

  let userRegistration = null;
  if (currentUser) {
    userRegistration = await EventRegistration.findOne({
      event: eventId,
      user: currentUser._id,
    })
      .populate('certificate')
      .lean();
  }

  return {
    ...event,
    isRegistered: Boolean(userRegistration && userRegistration.status !== 'cancelled'),
    userRegistration,
  };
};

/**
 * Update event details (Organizer or Super Admin)
 */
exports.updateEvent = async (eventId, data, user) => {
  const event = await Event.findById(eventId);
  if (!event) {
    throw ApiError.notFound('Event not found.');
  }

  const isOrganizer = event.organizer.toString() === user._id.toString();
  const isAdmin = user.role === 'super_admin';
  if (!isOrganizer && !isAdmin) {
    throw ApiError.forbidden('Only the organizer or super admin can update this event.');
  }

  const updatable = [
    'title',
    'description',
    'type',
    'category',
    'mode',
    'location',
    'meetingLink',
    'bannerUrl',
    'speakers',
    'startDate',
    'endDate',
    'durationMinutes',
    'capacity',
    'registrationDeadline',
    'status',
    'tags',
    'prerequisites',
    'certificateEligible',
  ];

  updatable.forEach((key) => {
    if (data[key] !== undefined) {
      event[key] = data[key];
    }
  });

  if (event.endDate < event.startDate) {
    throw ApiError.badRequest('End date must be after start date.');
  }

  await event.save();
  return event;
};

/**
 * Delete or cancel an event (Organizer or Super Admin)
 */
exports.deleteEvent = async (eventId, user) => {
  const event = await Event.findById(eventId);
  if (!event) {
    throw ApiError.notFound('Event not found.');
  }

  const isOrganizer = event.organizer.toString() === user._id.toString();
  const isAdmin = user.role === 'super_admin';
  if (!isOrganizer && !isAdmin) {
    throw ApiError.forbidden('Only the organizer or super admin can delete this event.');
  }

  event.status = 'cancelled';
  await event.save();

  // Notify registered attendees of cancellation
  const activeRegistrations = await EventRegistration.find({
    event: event._id,
    status: 'registered',
  }).lean();

  activeRegistrations.forEach((reg) => {
    notificationService.create({
      recipient: reg.user,
      type: 'event_update',
      priority: 'high',
      title: `Event Cancelled: ${event.title}`,
      body: `The event "${event.title}" scheduled for ${new Date(event.startDate).toLocaleDateString()} has been cancelled by the organizer.`,
      link: `/events/${event._id}`,
    }).catch((err) => logger.warn(`Failed to notify attendee of event cancellation: ${err.message}`));
  });

  return { message: 'Event successfully cancelled', eventId };
};

/**
 * Register for an event
 */
exports.registerForEvent = async (eventId, user) => {
  const event = await Event.findById(eventId);
  if (!event) {
    throw ApiError.notFound('Event not found.');
  }

  if (event.status === 'cancelled') {
    throw ApiError.badRequest('Cannot register for a cancelled event.');
  }

  if (event.status === 'completed') {
    throw ApiError.badRequest('This event has already completed.');
  }

  const now = new Date();
  if (event.registrationDeadline && now > new Date(event.registrationDeadline)) {
    throw ApiError.badRequest('Registration deadline for this event has passed.');
  }

  if (now > new Date(event.endDate)) {
    throw ApiError.badRequest('Event has already ended.');
  }

  // Check existing registration first
  let registration = await EventRegistration.findOne({
    event: eventId,
    user: user._id,
  });

  if (registration) {
    if (registration.status === 'registered' || registration.status === 'attended') {
      throw ApiError.badRequest('You are already registered for this event.');
    }
    // If was previously cancelled, check capacity before reactivating
    if (event.capacity > 0 && event.registeredCount >= event.capacity) {
      throw ApiError.badRequest('Event has reached maximum capacity.');
    }
    registration.status = 'registered';
    registration.registeredAt = new Date();
    await registration.save();
  } else {
    // Check capacity if set
    if (event.capacity > 0 && event.registeredCount >= event.capacity) {
      throw ApiError.badRequest('Event has reached maximum capacity.');
    }
    registration = await EventRegistration.create({
      event: eventId,
      user: user._id,
      status: 'registered',
      registeredAt: new Date(),
    });
  }

  // Update registered count
  const count = await EventRegistration.countDocuments({
    event: eventId,
    status: { $in: ['registered', 'attended'] },
  });
  event.registeredCount = count;
  await event.save();

  // Send registration confirmation notification
  notificationService.create({
    recipient: user._id,
    type: 'event_registration',
    priority: 'medium',
    title: `Registration Confirmed: ${event.title}`,
    body: `You are registered for "${event.title}" on ${new Date(event.startDate).toLocaleString()}. Mode: ${event.mode}.`,
    link: `/events/${event._id}`,
    metadata: {
      eventId: event._id,
      meetingLink: event.joinUrl,
    },
  }).catch((err) => logger.warn(`Event registration notification error: ${err.message}`));

  return registration;
};

/**
 * Cancel registration
 */
exports.cancelRegistration = async (eventId, user) => {
  const registration = await EventRegistration.findOne({
    event: eventId,
    user: user._id,
    status: 'registered',
  });

  if (!registration) {
    throw ApiError.badRequest('No active registration found for this event.');
  }

  registration.status = 'cancelled';
  await registration.save();

  // Recalculate count
  const count = await EventRegistration.countDocuments({
    event: eventId,
    status: { $in: ['registered', 'attended'] },
  });
  await Event.updateOne({ _id: eventId }, { $set: { registeredCount: count } });

  return { message: 'Registration successfully cancelled', registrationId: registration._id };
};

/**
 * List registered attendees for organizer
 */
exports.getRegistrations = async (eventId, user) => {
  const event = await Event.findById(eventId);
  if (!event) {
    throw ApiError.notFound('Event not found.');
  }

  const isOrganizer = event.organizer.toString() === user._id.toString();
  const isAdmin = user.role === 'super_admin';
  if (!isOrganizer && !isAdmin) {
    throw ApiError.forbidden('Only the organizer or admin can view attendee lists.');
  }

  const registrations = await EventRegistration.find({ event: eventId })
    .populate('user', 'firstName lastName email avatar role college')
    .populate('certificate', 'certificateNumber verificationUrl status pdfUrl issuedAt')
    .sort({ registeredAt: -1 })
    .lean();

  return registrations;
};

/**
 * Mark Attendance (Single or Bulk)
 */
exports.markAttendance = async (eventId, attendeeUpdates, user) => {
  const event = await Event.findById(eventId);
  if (!event) {
    throw ApiError.notFound('Event not found.');
  }

  const isOrganizer = event.organizer.toString() === user._id.toString();
  const isAdmin = user.role === 'super_admin';
  if (!isOrganizer && !isAdmin) {
    throw ApiError.forbidden('Only the organizer or admin can mark attendance.');
  }

  const updates = Array.isArray(attendeeUpdates) ? attendeeUpdates : [attendeeUpdates];
  if (updates.length === 0) {
    throw ApiError.badRequest('No attendance updates provided.');
  }

  const bulkOps = updates.map((item) => {
    const isAttended = item.status === 'attended';
    return {
      updateOne: {
        filter: { event: eventId, user: item.userId },
        update: {
          $set: {
            status: item.status || 'attended',
            attendedAt: isAttended ? new Date() : null,
            ...(item.notes ? { notes: item.notes } : {}),
          },
        },
      },
    };
  });

  await EventRegistration.bulkWrite(bulkOps);

  // Recalculate attendedCount
  const attendedCount = await EventRegistration.countDocuments({
    event: eventId,
    status: 'attended',
  });
  event.attendedCount = attendedCount;
  await event.save();

  return {
    message: 'Attendance successfully updated',
    attendedCount,
    updatedRecords: updates.length,
  };
};

/**
 * Submit Event Feedback & Rating
 */
exports.submitFeedback = async (eventId, feedbackData, user) => {
  const { rating, comment = '', recommended = true } = feedbackData;

  if (!rating || rating < 1 || rating > 5) {
    throw ApiError.badRequest('Rating must be between 1 and 5 stars.');
  }

  const event = await Event.findById(eventId);
  if (!event) {
    throw ApiError.notFound('Event not found.');
  }

  // Verify registration
  const registration = await EventRegistration.findOne({
    event: eventId,
    user: user._id,
  });

  if (!registration || registration.status === 'cancelled') {
    throw ApiError.badRequest('You must be registered for this event to leave feedback.');
  }

  // Create or update feedback
  const feedback = await EventFeedback.findOneAndUpdate(
    { event: eventId, user: user._id },
    {
      $set: {
        rating: Number(rating),
        comment: comment.trim(),
        recommended: Boolean(recommended),
      },
    },
    { upsert: true, new: true }
  );

  // Recalculate average rating
  const stats = await EventFeedback.aggregate([
    { $match: { event: new mongoose.Types.ObjectId(eventId) } },
    {
      $group: {
        _id: '$event',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    event.averageRating = Math.round(stats[0].avgRating * 10) / 10;
    event.feedbackCount = stats[0].count;
    await event.save();
  }

  return feedback;
};

/**
 * List Feedback for an event
 */
exports.listFeedback = async (eventId) => {
  const feedback = await EventFeedback.find({ event: eventId })
    .populate('user', 'firstName lastName avatar role')
    .sort({ createdAt: -1 })
    .lean();

  return feedback;
};

/**
 * Issue certificates for all attended participants
 */
exports.issueCertificates = async (eventId, user) => {
  const event = await Event.findById(eventId);
  if (!event) {
    throw ApiError.notFound('Event not found.');
  }

  const isOrganizer = event.organizer.toString() === user._id.toString();
  const isAdmin = user.role === 'super_admin';
  if (!isOrganizer && !isAdmin) {
    throw ApiError.forbidden('Only the organizer or admin can issue certificates.');
  }

  if (!event.certificateEligible) {
    throw ApiError.badRequest('This event is not marked as certificate eligible.');
  }

  // Find attended registrations without certificates
  const attendedRegs = await EventRegistration.find({
    event: eventId,
    status: 'attended',
    certificate: { $exists: false },
  }).populate('user');

  if (attendedRegs.length === 0) {
    return {
      message: 'No eligible attended participants without certificates found.',
      issuedCount: 0,
    };
  }

  let issuedCount = 0;
  for (const reg of attendedRegs) {
    try {
      const recipientUser = reg.user;
      const cert = await certificateService.issueCertificate(
        {
          userId: recipientUser._id,
          type: 'event_participation',
          title: `Participation Certificate: ${event.title}`,
          issuer: `${user.firstName || 'Event'} ${user.lastName || 'Organizer'}`,
          organization: 'Prashikshan Platform',
          skills: event.tags && event.tags.length > 0 ? event.tags : ['Professional Development'],
          description: `Successfully attended and participated in "${event.title}" (${event.type.toUpperCase()}) on ${new Date(event.startDate).toLocaleDateString()}.`,
        },
        user
      );

      reg.certificate = cert._id;
      await reg.save();
      issuedCount++;

      // Send notification
      notificationService.create({
        recipient: recipientUser._id,
        type: 'certificate_issued',
        priority: 'high',
        title: `Certificate Issued: ${event.title}`,
        body: `Congratulations! Your certificate of participation for "${event.title}" is now ready to download.`,
        link: `/certificates`,
        metadata: {
          eventId: event._id,
          certificateId: cert._id,
        },
      }).catch((e) => logger.warn(`Cert notification failed: ${e.message}`));
    } catch (err) {
      logger.error(`Failed to issue cert for user ${reg.user._id}: ${err.message}`);
    }
  }

  return {
    message: `Successfully issued ${issuedCount} certificates.`,
    issuedCount,
  };
};

/**
 * Get events created by logged in user
 */
exports.getMyEvents = async (user) => {
  const events = await Event.find({ organizer: user._id })
    .sort({ startDate: -1 })
    .lean();

  return events;
};

/**
 * Get events user is registered for
 */
exports.getMyRegistrations = async (user) => {
  const registrations = await EventRegistration.find({
    user: user._id,
    status: { $ne: 'cancelled' },
  })
    .populate({
      path: 'event',
      populate: { path: 'organizer', select: 'firstName lastName avatar role' },
    })
    .populate('certificate')
    .sort({ registeredAt: -1 })
    .lean();

  return registrations;
};

/**
 * Calendar format events
 */
exports.getCalendarEvents = async (start, end, user = null) => {
  const filter = { status: { $ne: 'cancelled' } };

  if (start && end) {
    filter.startDate = { $gte: new Date(start), $lte: new Date(end) };
  }

  const events = await Event.find(filter)
    .populate('organizer', 'firstName lastName avatar role')
    .lean();

  let userRegs = new Set();
  if (user) {
    const regs = await EventRegistration.find({
      user: user._id,
      status: { $ne: 'cancelled' },
    }).select('event');
    userRegs = new Set(regs.map((r) => r.event.toString()));
  }

  return events.map((e) => ({
    id: e._id,
    title: e.title,
    start: e.startDate,
    end: e.endDate,
    type: e.type,
    mode: e.mode,
    status: e.status,
    location: e.location,
    meetingLink: e.meetingLink,
    isRegistered: userRegs.has(e._id.toString()),
    organizerName: `${e.organizer?.firstName || ''} ${e.organizer?.lastName || ''}`.trim(),
  }));
};
