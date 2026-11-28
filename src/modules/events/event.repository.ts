import { pool, type Queryable } from "@/db";
import type {
   CreateEventInput,
   Event,
   EventUpdateData,
   EventWithOrganizer,
} from "@/modules/events/event.interface";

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

const getById = async (id: number, db: Queryable = pool) => {
   const { rows } = await db.query<EventWithOrganizer>(
      `
      SELECT e.*,
         JSON_BUILD_OBJECT(
            'id', u.id,
            'name', u.name,
            'email', u.email
         ) AS organizer
      FROM events e
      JOIN users u
         ON e.organizer_id = u.id
      WHERE e.id = $1
      `,
      [id],
   );

   return rows[0] ?? null;
};

const lockById = async (id: number, db: Queryable = pool) => {
   const { rows } = await db.query<Event>(
      `
      SELECT * FROM events WHERE id = $1 FOR UPDATE
      `,
      [id],
   );
   return rows[0] ?? null;
};

const update = async (id: number, data: EventUpdateData, db: Queryable = pool) => {
   const fields = Object.keys(data) as (keyof EventUpdateData)[];
   const values = fields.map((field) => data[field]);
   const setClause = fields.map((field, index) => `${field} = $${index + 1}`).join(", ");

   const { rows } = await db.query<Event>(
      `UPDATE events
       SET ${setClause}, updated_at = NOW()
       WHERE id = $${fields.length + 1}
       RETURNING *`,
      [...values, id],
   );

   return rows[0] ?? null;
};

const deleteEvent = async (id: number, db: Queryable = pool) => {
   const { rowCount } = await db.query(`DELETE FROM events WHERE id = $1`, [id]);
   return (rowCount ?? 0) > 0;
};

const reserveSeats = async (id: number, count: number, db: Queryable = pool) => {
   const { rows } = await db.query<Event>(
      `
      UPDATE events
      SET available_seats = available_seats - $1,
          updated_at = NOW()
      WHERE id = $2 AND available_seats >= $1
      RETURNING *
      `,
      [count, id],
   );

   return rows[0] ?? null;
};

const releaseSeats = async (id: number, count: number, db: Queryable = pool) => {
   const { rows } = await db.query<Event>(
      `
      UPDATE events
      SET available_seats = available_seats + $1,
          updated_at = NOW()
      WHERE id = $2 AND available_seats + $1 <= total_seats
      RETURNING *
      `,
      [count, id],
   );

   return rows[0] ?? null;
};

export const eventRepository = {
   create,
   getAll,
   getById,
   lockById,
   update,
   reserveSeats,
   releaseSeats,
   delete: deleteEvent,
};
