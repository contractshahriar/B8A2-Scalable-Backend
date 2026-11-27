import { z } from "zod";
import { requiredNumber, requiredString } from "@/utils/validation";

export const createEventSchema = z.object({
   title: requiredString("Title"),
   description: requiredString("Description"),
   category: requiredString("Category"),
   date: z.iso.datetime({
      error: (issue) => (issue.input === undefined ? "Date is required" : "Invalid date format"),
   }),
   location: requiredString("Location"),
   total_seats: requiredNumber("Total seats")
      .int("Total seats must be an integer")
      .positive("Total seats must be positive"),
   price: requiredNumber("Price").nonnegative("Price cannot be negative"),
});
