import { pool } from "@/db";
import type { Booking, BookingPayload } from "@/modules/bookings/booking.interface";

const create = async (data: BookingPayload) => {
   const { event_id, tickets_booked, attendee_id, total_price } = data;

   const { rows } = await pool.query<Booking>(
      `
      INSERT INTO bookings (event_id, tickets_booked, attendee_id, total_price)
      VALUES ($1, $2, $3, $4)
      RETURNING *
      `,
      [event_id, tickets_booked, attendee_id, total_price],
   );

   return rows[0] ?? null;
};

const getUserBookings = async (userId: number) => {
   const { rows } = await pool.query<Booking>(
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

export const bookingRepository = {
   create,
   getUserBookings,
};
