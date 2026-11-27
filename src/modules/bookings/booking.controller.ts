import type { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import { bookingService } from "@/modules/bookings/booking.service";
import { bookingSchema } from "@/modules/bookings/booking.validation";
import { getAuthenticatedUser } from "@/utils/auth";

const bookEvent: RequestHandler = async (req, res) => {
   const user = getAuthenticatedUser(req);
   const payload = bookingSchema.parse(req.body);

   const booking = await bookingService.bookEvent(payload, user.id);

   return res.status(StatusCodes.CREATED).json({
      success: true,
      message: "Tickets booked successfully",
      data: booking,
   });
};

export const bookingController = {
   bookEvent,
};
