const EventEmitter = require('events');

/**
 * Internal event bus decoupling modules (e.g. Application -> Notification).
 * Swap for Redis pub/sub or a message broker later without touching
 * publisher/listener call sites.
 */
class EventBus extends EventEmitter {}

module.exports = new EventBus();
