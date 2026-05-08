const path = require('path');
const express = require('express');
const cors = require('cors');
const config = require('./config');
const apiRoutes = require('./routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

function createApp() {
  const app = express();

  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json());

  app.use('/api', apiRoutes);

  // Serve frontend statically (single-host deploy).
  const frontendDir = path.resolve(__dirname, '../../frontend');
  app.use(express.static(frontendDir));

  app.use('/api/*', notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
