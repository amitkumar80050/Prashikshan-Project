const http = require('http');
const { Server } = require('socket.io');
const env = require('./config/env');
const logger = require('./config/logger');
const connectDB = require('./config/db');
const app = require('./app');
const initSockets = require('./sockets');

async function bootstrap() {
  await connectDB();
  require('./jobs/mentorshipReminders')();
  require('./jobs/trainingReminders')();

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: { origin: env.allowedOrigins, credentials: true },
  });

  initSockets(io);
  require('./utils/socketEmitter').setIo(io);
  app.set('io', io); // accessible in controllers via req.app.get('io')

  server.listen(env.port, '0.0.0.0', () => {
    logger.info(`Prashikshan API running on port ${env.port} [${env.nodeEnv}]`);
  });

  // --- Graceful shutdown ---
  const shutdown = (signal) => {
    logger.info(`${signal} received. Shutting down gracefully...`);
    server.close(() => {
      logger.info('HTTP server closed.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('unhandledRejection', (err) => {
    logger.error(`Unhandled Rejection: ${err.message}`);
    server.close(() => process.exit(1));
  });
}
bootstrap();
