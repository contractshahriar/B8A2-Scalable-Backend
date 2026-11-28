import type { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import { bookingService } from "@/modules/bookings/booking.service";
import { bookingSchema } from "@/modules/bookings/booking.validation";
import { getAuthenticatedUser } from "@/utils/auth";
import { idSchema } from "@/utils/validation";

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

const getUserBookings: RequestHandler = async (req, res) => {
   const user = getAuthenticatedUser(req);

   const bookings = await bookingService.getUserBookings(user.id);

   return res.status(StatusCodes.OK).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: bookings,
   });
};

const cancelBooking: RequestHandler = async (req, res) => {
   const id = idSchema("Booking").parse(req.params.id);
   const user = getAuthenticatedUser(req);

   const booking = await bookingService.cancelBooking(id, user.id);

   return res.status(StatusCodes.OK).json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking,
   });
};

export const bookingController = {
   bookEvent,
   getUserBookings,
   cancelBooking,
};
