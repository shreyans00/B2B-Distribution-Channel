// Knex configuration for development (CommonJS)
// Loads env from project root .env (one level up from backend)
require("dotenv").config({
  path: require("path").resolve(process.cwd(), "..", ".env"),
});

/** @type {import('knex').Knex.Config} */
const config = {
  client: "mysql2",
  connection: {
    host: process.env.MYSQL_HOST || "127.0.0.1",
    port: parseInt(process.env.MYSQL_PORT || "3306", 10),
    user: process.env.MYSQL_USER || "appuser",
    password: process.env.MYSQL_PASSWORD || "apppassword",
    database: process.env.MYSQL_DATABASE || "distribution_db",
  },
  pool: { min: 0, max: 10 },
  migrations: {
    directory: "./migrations",
    tableName: "knex_migrations",
    extension: "cjs",
  },
  seeds: {
    directory: "./seeds",
    extension: "cjs",
  },
};

module.exports = config;
