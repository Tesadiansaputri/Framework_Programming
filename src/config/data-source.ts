import { config } from 'dotenv';
import { DataSource } from 'typeorm';

// membaca file .env
config();

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || '',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || '',

  // pola *entity.js agar cocok dengan book-entity.js dan users-entity.js juga
  entities: ['dist/**/*entity.js'],
  migrations: ['dist/migrations/*.js'],

  synchronize: false,
});