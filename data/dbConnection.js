const { Pool } = require('pg');

// Production Database in Neon
const pool = new Pool({
    host: process.env.PGHOST,
    database: process.env.PGDATABASE,
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,
    port: 5432,
    ssl: true,
    keepAlive: true,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000
});

// Neon drops idle connections normally; log it, don't crash
pool.on('error', (err) => {
    console.error('Idle Postgres client error:', err.message);
});

// Startup check that releases the connection straight away
pool.query('SELECT 1')
    .then(() => console.log('Connected to Postgres'))
    .catch((err) => console.error('Error with postgres connection:', err.message));

module.exports = { pool };