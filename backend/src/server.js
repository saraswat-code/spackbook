const { createApp } = require('./app');
const config = require('./config');
const { trainModels } = require('./ml');

const app = createApp();

const start = Date.now();
const { accuracy } = trainModels();
console.log(`[ml] models trained in ${Date.now() - start}ms (no-show acc=${accuracy.toFixed(3)})`);

app.listen(config.port, () => {
  console.log(`SpaceBook API → http://localhost:${config.port}/api`);
  console.log(`Frontend     → http://localhost:${config.port}`);
});
