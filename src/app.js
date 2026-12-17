// Builds the Express app. Does NOT start listening - server.js does that.
const path = require('node:path');
const morgan = require('morgan');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const env = require('./config/env');
const routes = require('./routes');
const notFound = require('./middlewares/not-found');
const errorHandler = require('./middlewares/error-handler');

const app = express();
morgan.token('safe-path', (req) => req.path.replace(/[\r\n]/g, ''));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(':method :safe-path :status :response-time ms'));
}
app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: (origin, done) => done(null, !origin || env.corsOrigins.includes(origin)) }));
app.use(express.json());
app.use('/uploads/covers', (req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  next();
}, express.static(path.join(__dirname, '..', 'uploads', 'covers'), { index: false }));

// Hub Contract: every endpoint lives under /api/v1
app.use('/api/v1', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
