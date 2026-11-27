import type { z } from "zod";
import type { createEventSchema } from "@/modules/events/event.validation";

export type CreateEventInput = z.infer<typeof createEventSchema>;

export interface Event {
   id: number;
   title: string;
   description: string;
   category: string;
   date: string;
   location: string;
   total_seats: number;
   available_seats: number;
   price: number;
   organizer_id: number;
   created_at: string;
   updated_at: string;
}

export interface EventWithOrganizer extends Event {
   organizer: {
      id: number;
      name: string;
      email: string;
   };
}
