import { createApp } from './app';
import { loadConfig } from './config';
import { createDatabase } from './db';

const config = loadConfig();
const app = createApp({
  db: createDatabase(config.databaseFile),
  clock: () => new Date(),
  jwtSecret: config.jwtSecret,
});

app.listen(config.port, () => console.log(`API listening on http://localhost:${config.port}`));
