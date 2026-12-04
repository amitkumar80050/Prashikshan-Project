const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const eventService = require('./event.service');

exports.createEvent = catchAsync(async (req, res) => {
  const event = await eventService.createEvent(req.body, req.user);
  sendSuccess(res, {
    statusCode: 201,
    message: 'Event created successfully',
    data: event,
  });
});

exports.listEvents = catchAsync(async (req, res) => {
  const result = await eventService.listEvents(req.query, req.user);
  sendSuccess(res, {
    message: 'Events retrieved successfully',
    data: result.events,
    meta: result.pagination,
  });
});

exports.getEventById = catchAsync(async (req, res) => {
  const event = await eventService.getEventById(req.params.id, req.user);
  sendSuccess(res, {
    message: 'Event retrieved successfully',
    data: event,
  });
});

exports.updateEvent = catchAsync(async (req, res) => {
  const event = await eventService.updateEvent(req.params.id, req.body, req.user);
  sendSuccess(res, {
    message: 'Event updated successfully',
    data: event,
  });
});

exports.deleteEvent = catchAsync(async (req, res) => {
  const result = await eventService.deleteEvent(req.params.id, req.user);
  sendSuccess(res, {
    message: result.message,
    data: result,
  });
});

exports.registerForEvent = catchAsync(async (req, res) => {
  const registration = await eventService.registerForEvent(req.params.id, req.user);
  sendSuccess(res, {
    statusCode: 201,
    message: 'Successfully registered for event',
    data: registration,
  });
});

exports.cancelRegistration = catchAsync(async (req, res) => {
  const result = await eventService.cancelRegistration(req.params.id, req.user);
  sendSuccess(res, {
    message: result.message,
    data: result,
  });
});

exports.getRegistrations = catchAsync(async (req, res) => {
  const registrations = await eventService.getRegistrations(req.params.id, req.user);
  sendSuccess(res, {
    message: 'Attendee registrations retrieved',
    data: registrations,
  });
});

exports.markAttendance = catchAsync(async (req, res) => {
  const result = await eventService.markAttendance(
    req.params.id,
    req.body.attendees || req.body,
    req.user
  );
  sendSuccess(res, {
    message: result.message,
    data: result,
  });
});

exports.submitFeedback = catchAsync(async (req, res) => {
  const feedback = await eventService.submitFeedback(req.params.id, req.body, req.user);
  sendSuccess(res, {
    statusCode: 201,
    message: 'Feedback submitted successfully',
    data: feedback,
  });
});

exports.listFeedback = catchAsync(async (req, res) => {
  const feedback = await eventService.listFeedback(req.params.id);
  sendSuccess(res, {
    message: 'Event feedback retrieved',
    data: feedback,
  });
});

exports.issueCertificates = catchAsync(async (req, res) => {
  const result = await eventService.issueCertificates(req.params.id, req.user);
  sendSuccess(res, {
    message: result.message,
    data: result,
  });
});

exports.getMyEvents = catchAsync(async (req, res) => {
  const events = await eventService.getMyEvents(req.user);
  sendSuccess(res, {
    message: 'My organized events retrieved',
    data: events,
  });
});

exports.getMyRegistrations = catchAsync(async (req, res) => {
  const registrations = await eventService.getMyRegistrations(req.user);
  sendSuccess(res, {
    message: 'My registered events retrieved',
    data: registrations,
  });
});

exports.getCalendarEvents = catchAsync(async (req, res) => {
  const events = await eventService.getCalendarEvents(
    req.query.start,
    req.query.end,
    req.user
  );
  sendSuccess(res, {
    message: 'Calendar events retrieved',
    data: events,
  });
});
