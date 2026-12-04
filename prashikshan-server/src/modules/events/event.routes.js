const express = require('express');
const eventController = require('./event.controller');
const authenticate = require('../../middlewares/auth');
const { authorize } = require('../../middlewares/auth');
const { verifyAccessToken } = require('../../utils/jwt');
const User = require('../../models/User');

const router = express.Router();

async function optionalAuthenticate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');
    if (scheme === 'Bearer' && token) {
      const payload = verifyAccessToken(token);
      const user = await User.findById(payload.sub);
      if (user && user.isActive) {
        req.user = user;
      }
    }
  } catch (e) {
    // optional, proceed without req.user
  }
  return next();
}

// Public & optionally authenticated routes
router.get('/', optionalAuthenticate, eventController.listEvents);
router.get('/calendar', optionalAuthenticate, eventController.getCalendarEvents);

// User-specific routes (must be authenticated)
router.get('/mine', authenticate, eventController.getMyEvents);
router.get('/my-registrations', authenticate, eventController.getMyRegistrations);

// Event creation (Organizers & Admin)
router.post(
  '/',
  authenticate,
  authorize('super_admin', 'college_admin', 'company_hr', 'recruiter', 'trainer', 'mentor', 'student'),
  eventController.createEvent
);

// Event specific detail and feedback listing
router.get('/:id', optionalAuthenticate, eventController.getEventById);
router.get('/:id/feedback', eventController.listFeedback);

// Event update & cancellation
router.put('/:id', authenticate, eventController.updateEvent);
router.patch('/:id', authenticate, eventController.updateEvent);
router.delete('/:id', authenticate, eventController.deleteEvent);

// Registration & participation
router.post('/:id/register', authenticate, eventController.registerForEvent);
router.post('/:id/cancel-registration', authenticate, eventController.cancelRegistration);
router.delete('/:id/registration', authenticate, eventController.cancelRegistration);

// Organizer attendee & attendance management
router.get('/:id/registrations', authenticate, eventController.getRegistrations);
router.patch('/:id/attendance', authenticate, eventController.markAttendance);
router.post('/:id/certificates/issue', authenticate, eventController.issueCertificates);

// Feedback submission
router.post('/:id/feedback', authenticate, eventController.submitFeedback);

module.exports = router;
