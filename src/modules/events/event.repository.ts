import { pool } from "@/db";
import type { CreateEventInput } from "@/modules/events/event.interface";

const create = async (data: CreateEventInput, organizer: number) => {
   const { title, description, category, date, location, total_seats, price } = data;
   const { rows } = await pool.query<Event>(
      `
      INSERT INTO events(title,description,category,date,location,total_seats,available_seats,price,organizer_id)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
      `,
      [title, description, category, date, location, total_seats, total_seats, price, organizer],
   );

   return rows[0] ?? null;
};

const getAll = async (search?: string) => {
   const { rows } = await pool.query<Event>(
      `
      SELECT * FROM events
      WHERE (
         $1::text IS NULL
         OR title ILIKE $1
         OR description ILIKE $1
      )
      ORDER BY created_at DESC
      `,
      [search ? `%${search}%` : null],
   );
   return rows;
};

export const eventRepository = {
   create,
   getAll,
};
