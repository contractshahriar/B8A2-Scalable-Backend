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
   status: BookingStatus;
   created_at: string;
   updated_at: string;
}

interface BookedEvent {
   id: number;
   title: string;
   date: string;
   location: string;
}

export interface UserBooking extends Omit<Booking, "event_id" | "attendee_id" | "updated_at"> {
   event: BookedEvent;
}
