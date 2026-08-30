const { Pool } = require("pg");
require("dotenv").config();

const u = new URL(process.env.DATABASE_URL);

const pool = new Pool({
  host: "3.220.135.142",
  port: 5432,

  user: decodeURIComponent(u.username),
  password: decodeURIComponent(u.password),
  database: u.pathname.slice(1),

  ssl: {
    rejectUnauthorized: false,
    servername: u.hostname,
  },

  max: 5,
  connectionTimeoutMillis: 15000,
});

pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL pool error:", err);
});

module.exports = pool;
