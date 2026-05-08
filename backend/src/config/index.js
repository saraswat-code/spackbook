const config = {
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  ml: {
    syntheticDatasetSize: 500,
    seed: 42,
    learningRate: 0.05,
    epochs: 200,
  },
};

module.exports = config;
