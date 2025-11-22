import { Injectable, OnModuleInit,OnModuleDestroy } from '@nestjs/common';
import { Pool } from 'pg';
@Injectable()
export class DbService implements OnModuleInit, OnModuleDestroy {
  private readonly pool = new Pool(
    {connectionString: process.env.DATABASE_URL}
  );

  async onModuleInit() {
    await this.pool.connect();
    console.log('Database connected successfully');
    await this.migrations();
  }
  async migrations() {
   const initial = `
    CREATE TABLE IF NOT EXISTS users (
      id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      phone BIGINT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      activated BOOLEAN DEFAULT FALSE
    );
    DO $$
    BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
            CREATE TYPE user_role AS ENUM ('student', 'teacher','admin','parent');
        END IF;
    END$$;
    CREATE TABLE IF NOT EXISTS user_roles (
    user_id INT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    role user_role,
    confirmed BOOLEAN DEFAULT FALSE
  );
   CREATE TABLE IF NOT EXISTS teachers (
    id INT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    subject VARCHAR(100) NOT NULL,
    experience INT,
    qualifications VARCHAR(255)
  );
   CREATE TABLE IF NOT EXISTS classes (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    class_teacher_id INT REFERENCES teachers(id) ON DELETE SET NULL,
    teachers_ids INT[]
  );
   CREATE TABLE IF NOT EXISTS parents (
    id INT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    child_name VARCHAR(100) NOT NULL,
    phone BIGINT
  );
    `;
    console.log('Running migrations...');
    await this.pool.query(initial);
    console.log('Migrations completed.');

  }
  async onModuleDestroy() {
    await this.pool.end();
    console.log('Database connection closed');
  }

  async query(text: string, params?: any[]) {
    return this.pool.query(text, params);
  }
}