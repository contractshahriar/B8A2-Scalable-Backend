import { z } from "zod";
import { idSchema, requiredNumber } from "@/utils/validation";

export const bookingSchema = z.object({
   event_id: idSchema("Event"),
   tickets_booked: requiredNumber("Tickets booked").int().positive(),
});
