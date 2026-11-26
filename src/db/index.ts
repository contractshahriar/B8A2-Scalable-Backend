import { Pool } from "pg";
import config from "@/config";

export const pool = new Pool({
   connectionString: config.connection_string,
});

// Check database connection
export const checkDatabaseConnection = async () => {
   await pool.query("SELECT 1");
   console.log("Database connected successfully!");
};

// Initial database
export const initializeDatabase = async () => {
   await pool.query(`
      CREATE TABLE IF NOT EXISTS users(
         id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
         name TEXT NOT NULL,
         email TEXT UNIQUE NOT NULL,
         password TEXT NOT NULL,
         role TEXT NOT NULL DEFAULT 'attendee',
         
         created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
         updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

         CONSTRAINT users_role_check
            CHECK (role IN ('attendee', 'organizer'))
      );
   `);

   console.log("Database tables initialized successfully!");
};
