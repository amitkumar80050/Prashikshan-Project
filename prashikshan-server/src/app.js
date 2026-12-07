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


const path = require('path');
const app = express();

// --- Security & parsing (order matters) ---
const corsOptions = {
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    const normalized = origin.replace(/\/+$/, '');
    if (
      env.allowedOrigins.includes(normalized) ||
      /^https:\/\/prashikshan-project[a-z0-9-]*\.vercel\.app$/i.test(normalized)
    ) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
};

applySecurity(app);
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(compression());


// --- Simple translation middleware (in-memory resources) ---
// Loads short translation resources from src/config/translations.js and
// exposes req.t(key) and res.locals.t for templates. Locale selection order:
// 1) ?lang=xx  2) cookie 'lang'  3) Accept-Language header  4) default 'en'
const translations = require('./config/translations');
function detectLocale(req) {
  if (req.query && req.query.lang) return req.query.lang;
  if (req.cookies && req.cookies.lang) return req.cookies.lang;
  const accept = req.headers['accept-language'];
  if (accept) return accept.split(',')[0].split('-')[0];
  return 'en';
}
app.use((req, res, next) => {
  const locale = detectLocale(req);
  req.locale = translations[locale] ? locale : 'en';
  req.t = (key, defaultText) => (translations[req.locale] && translations[req.locale][key]) || defaultText || key;
  res.locals.t = req.t;
  next();
});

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
