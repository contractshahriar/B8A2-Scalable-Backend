import { StatusCodes } from "http-status-codes";
import type { BookingInput } from "@/modules/bookings/booking.interface";
import { bookingRepository } from "@/modules/bookings/booking.repository";
import { eventRepository } from "@/modules/events/event.repository";
import AppError from "@/utils/error/app-error";

const bookEvent = async (data: BookingInput, userId: number) => {
   // Check if the event exists
   const event = await eventRepository.getById(data.event_id);
   if (!event) throw new AppError("Event not found", StatusCodes.NOT_FOUND);

   // Check if the user trying to book own event
   if (event.organizer_id === userId)
      throw new AppError("Cannot book own event", StatusCodes.FORBIDDEN);

   // Check if the event date has already passed
   if (new Date(event.date) <= new Date())
      throw new AppError("The event date has already passed", StatusCodes.BAD_REQUEST);

   // Check if available_seats >= tickets_booked
   if (event.available_seats < data.tickets_booked)
      throw new AppError("Not enough seats are available", StatusCodes.BAD_REQUEST);

   // Book the event
   const booking = await bookingRepository.create({
      event_id: data.event_id,
      tickets_booked: data.tickets_booked,
      attendee_id: userId,
      total_price: data.tickets_booked * event.price,
   });
   if (!booking) throw new Error("Failed to create booking");

   // Update available_seats
   await eventRepository.updateAvailableSeats(
      event.id,
      event.available_seats - data.tickets_booked,
   );

   return booking;
};

const getUserBookings = async (userId: number) => {
   const bookings = await bookingRepository.getUserBookings(userId);
   return bookings;
};

const cancelBooking = async (bookingId: number, userId: number) => {
   // Check if the booking exists
   const booking = await bookingRepository.findById(bookingId);
   if (!booking) throw new AppError("Booking not found", StatusCodes.NOT_FOUND);

   // Check if the user has booked this
   if (booking.attendee_id !== userId)
      throw new AppError("Unauthorized action", StatusCodes.FORBIDDEN);

   // Check if the booking has already been cancelled
   if (booking.status === "cancelled")
      throw new AppError("Booking has already been cancelled", StatusCodes.CONFLICT);

   // Check if the event date has already passed
   const event = await eventRepository.getById(booking.event_id);
   if (!event) throw new AppError("Unauthorized action", StatusCodes.FORBIDDEN);
   if (new Date(event.date) <= new Date())
      throw new AppError("The event date has already passed", StatusCodes.BAD_REQUEST);

   // Cancel booking
   const cancelledBooking = await bookingRepository.cancel(bookingId);
   if (!cancelledBooking) throw new Error("Failed to cancel booking");

   // Update available_seats
   await eventRepository.updateAvailableSeats(
      event.id,
      event.available_seats + booking.tickets_booked,
   );

   return cancelledBooking;
};

export const bookingService = {
   bookEvent,
   getUserBookings,
   cancelBooking,
};
