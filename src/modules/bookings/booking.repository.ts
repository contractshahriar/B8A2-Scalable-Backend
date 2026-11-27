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

export const bookingRepository = {
   create,
};
