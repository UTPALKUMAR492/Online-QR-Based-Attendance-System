const EventEmitter = require('events');

class SessionEmitter extends EventEmitter {}

const emitter = new SessionEmitter();

module.exports = emitter;
