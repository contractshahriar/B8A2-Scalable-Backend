import { pool, type Queryable } from "@/db";
import type { Booking, BookingPayload, UserBooking } from "@/modules/bookings/booking.interface";

const create = async (data: BookingPayload, db: Queryable = pool) => {
   const { event_id, tickets_booked, attendee_id, total_price } = data;

   const { rows } = await db.query<Booking>(
      `
      INSERT INTO bookings (event_id, tickets_booked, attendee_id, total_price)
      VALUES ($1, $2, $3, $4)
      RETURNING *
      `,
      [event_id, tickets_booked, attendee_id, total_price],
   );

   return rows[0] ?? null;
};

const findById = async (id: number, db: Queryable = pool) => {
   const { rows } = await db.query<Booking>(`SELECT * FROM bookings WHERE id = $1`, [id]);
   return rows[0] ?? null;
};

const lockById = async (id: number, db: Queryable = pool) => {
   const { rows } = await db.query<Booking>(
      `
      SELECT * FROM bookings WHERE id = $1 FOR UPDATE
      `,
      [id],
   );
   return rows[0] ?? null;
};

const getUserBookings = async (userId: number) => {
   const { rows } = await pool.query<UserBooking>(
      `
      SELECT
         b.id,
         JSON_BUILD_OBJECT (
            'id', e.id,
            'title', e.title,
            'date', e.date,
            'location', e.location
         ) as event,
         b.tickets_booked,
         b.total_price,
         b.status,
         b.created_at
      FROM bookings b
      JOIN events e
         ON e.id = b.event_id
      WHERE b.attendee_id = $1
      ORDER BY b.created_at DESC
      `,
      [userId],
   );

   return rows;
};

const cancel = async (id: number, db: Queryable = pool) => {
   const { rows } = await db.query<Booking>(
      `
      UPDATE bookings
      SET status = $1, updated_at = NOW()
      WHERE id = $2 AND status = 'confirmed'
      RETURNING *
      `,
      ["cancelled", id],
   );

   return rows[0] ?? null;
};

const countConfirmedTickets = async (eventId: number, db: Queryable = pool) => {
   const { rows } = await db.query(
      `SELECT COALESCE(SUM(tickets_booked), 0) AS total
       FROM bookings
       WHERE event_id = $1
         AND status = 'confirmed'`,
      [eventId],
   );

   return Number(rows[0].total);
};

export const bookingRepository = {
   create,
   findById,
   lockById,
   cancel,
   getUserBookings,
   countConfirmedTickets,
};
