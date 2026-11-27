import type { z } from "zod";
import type { bookingSchema } from "@/modules/bookings/booking.validation";

export type BookingInput = z.infer<typeof bookingSchema>;

export type BookingStatus = "confirmed" | "cancelled";

export interface BookingPayload extends BookingInput {
   attendee_id: number;
   total_price: number;
}

export interface Booking {
   id: string;
   event_id: number;
   attendee_id: number;
   tickets_booked: number;
   total_price: number;
   status: string;
   created_at: string;
   updated_at: string;
}
