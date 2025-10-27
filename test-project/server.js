const express = require('express');
const app = express();

// Environment variables (managed by Quay)
const PORT = process.env.PORT || 3000;
const APP_SECRET = process.env.APP_SECRET || 'default-secret';
const DB_PASSWORD = process.env.DB_PASSWORD || 'default-password';
const API_KEY = process.env.API_KEY || 'default-api-key';
const ENVIRONMENT = process.env.ENVIRONMENT || 'development';

app.get('/', (req, res) => {
  const secrets = {
    APP_SECRET: {
      loaded: APP_SECRET !== 'default-secret',
      value: APP_SECRET,
      source: APP_SECRET !== 'default-secret' ? 'Quay' : 'default'
    },
    DB_PASSWORD: {
      loaded: DB_PASSWORD !== 'default-password',
      value: DB_PASSWORD,
      source: DB_PASSWORD !== 'default-password' ? 'Quay' : 'default'
    },
    API_KEY: {
      loaded: API_KEY !== 'default-api-key',
      value: API_KEY,
      source: API_KEY !== 'default-api-key' ? 'Quay' : 'default'
    }
  };

  res.json({
    message: 'Quay Test Application',
    environment: ENVIRONMENT,
    status: 'running',
    timestamp: new Date().toISOString(),
    warning: '⚠️  This is a demo app - it displays secret values for demonstration purposes only!',
    secrets,
    summary: {
      total: 3,
      loaded_from_quay: Object.values(secrets).filter(s => s.loaded).length,
      using_defaults: Object.values(secrets).filter(s => !s.loaded).length
    }
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 Quay Test Application`);
  console.log(`   Environment: ${ENVIRONMENT}`);
  console.log(`   Port: ${PORT}`);
  console.log(`\n📦 Secrets loaded:`);
  console.log(`   APP_SECRET: ${APP_SECRET || '(not set)'}`);
  console.log(`   DB_PASSWORD: ${DB_PASSWORD || '(not set)'}`);
  console.log(`   API_KEY: ${API_KEY || '(not set)'}`);
  console.log(`\n⚠️  This is a demo app that displays secrets for demonstration purposes!`);
  console.log(`   Never do this in production.\n`);
});
