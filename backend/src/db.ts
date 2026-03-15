import knex, { Knex } from 'knex';
import { config } from './config';

let connectionInstance: Knex | null = null;

export function getDbConnection(): Knex {
  if (connectionInstance) return connectionInstance;

  connectionInstance = knex({
    client: 'mysql2',
    connection: {
      host: process.env.MYSQL_HOST || '127.0.0.1',
      port: parseInt(process.env.MYSQL_PORT || '49739', 10),
      user: process.env.MYSQL_USER || 'appuser',
      password: process.env.MYSQL_PASSWORD || 'Abcd@1234',
      database: process.env.MYSQL_DATABASE || 'distribution_db',
    },
    pool: { min: 0, max: 10 },
  });

  return connectionInstance;
}


