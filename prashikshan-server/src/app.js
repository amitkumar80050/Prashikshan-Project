const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const compression = require('compression');
const morgan = require('morgan');

const env = require('./config/env');
const logger = require('./config/logger');
const applySecurity = require('./middlewares/security');
const { apiLimiter } = require('./middlewares/rateLimiter');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');
const apiRoutes = require('./routes');
const activityTracker = require('./middlewares/activityTracker');
const { issueCsrfToken, verifyCsrfToken } = require('./middlewares/csrf');


const app = express();

// --- Security & parsing (order matters) ---
applySecurity(app);
app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(compression());
app.use(issueCsrfToken);   // every request gets/refreshes a CSRF cookie
app.use(activityTracker);  // logs every request after it completes


// --- Logging ---
app.use(
  morgan(env.nodeEnv === 'production' ? 'combined' : 'dev', {
    stream: { write: (message) => logger.http(message.trim()) },
  })
);

// --- Rate limiting (global; stricter per-route limiters layered on top) ---
app.use(`/api/${env.apiVersion}`, apiLimiter);

// --- Versioned API routes ---
app.use(`/api/${env.apiVersion}`, apiRoutes);

// --- 404 + centralized error handling (must be last) ---
app.use(notFound);
app.use(errorHandler);

module.exports = app;
