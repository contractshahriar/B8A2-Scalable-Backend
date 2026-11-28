import { Pool, type PoolClient } from "pg";
import config from "@/config";

export const pool = new Pool({
   connectionString: config.connection_string,
});

export type Queryable = Pool | PoolClient;

export const withTransaction = async <T>(
   callback: (client: PoolClient) => Promise<T>,
): Promise<T> => {
   const client = await pool.connect();

   try {
      await client.query("BEGIN");
      const result = await callback(client);
      await client.query("COMMIT");
      return result;
   } catch (error) {
      await client.query("ROLLBACK").catch(() => {});
      throw error;
   } finally {
      client.release();
   }
};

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
         
      CREATE TABLE IF NOT EXISTS events(
         id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

         title VARCHAR(255) NOT NULL,
         description TEXT NOT NULL,
         category VARCHAR(100) NOT NULL,
         date TIMESTAMPTZ NOT NULL,
         location TEXT NOT NULL,

         total_seats INT NOT NULL CHECK (total_seats > 0),
         available_seats INT NOT NULL,

         price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),

         organizer_id INT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
         
         created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
         updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

         CONSTRAINT valid_available_seats
            CHECK (available_seats >= 0 AND available_seats <= total_seats)
      );

      CREATE TABLE IF NOT EXISTS bookings (
         id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

         event_id INT NOT NULL REFERENCES events(id) ON DELETE RESTRICT,
         attendee_id INT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,

         tickets_booked INT NOT NULL CHECK (tickets_booked > 0),
         total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),

         status VARCHAR(20) NOT NULL DEFAULT 'confirmed'
            CHECK (status IN ('confirmed', 'cancelled')),

         created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
         updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
   `);

   console.log("Database tables initialized successfully!");
};
