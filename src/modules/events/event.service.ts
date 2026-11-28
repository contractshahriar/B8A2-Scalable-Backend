import { StatusCodes } from "http-status-codes";
import { withTransaction } from "@/db";
import { bookingRepository } from "@/modules/bookings/booking.repository";
import type {
   CreateEventInput,
   EventUpdateData,
   UpdateEventInput,
} from "@/modules/events/event.interface";
import { eventRepository } from "@/modules/events/event.repository";
import AppError from "@/utils/error/app-error";
import { reorderTimestamps } from "@/utils/reorder-timestamp";

const createEvent = async (data: CreateEventInput, organizer: number) => {
   const event = await eventRepository.create(data, organizer);
   if (!event) throw new Error("Failed to create event");
   return event;
};

const getAllEvents = async (search?: string) => {
   const events = await eventRepository.getAll(search);
   return events;
};

const getEventById = async (id: number) => {
   const event = await eventRepository.getById(id);
   if (!event) throw new AppError("Event not found", StatusCodes.NOT_FOUND);
   return reorderTimestamps(event);
};

const updateEvent = async (data: UpdateEventInput, eventId: number, userId: number) => {
   return withTransaction(async (client) => {
      const event = await eventRepository.lockById(eventId, client);
      if (!event) throw new AppError("Event not found", StatusCodes.NOT_FOUND);

      if (event.organizer_id !== userId)
         throw new AppError("Unauthorized: not the organizer", StatusCodes.FORBIDDEN);

      const updateData: EventUpdateData = { ...data };

      if (data.total_seats !== undefined) {
         const soldTickets = await bookingRepository.countConfirmedTickets(eventId, client);

         if (data.total_seats < soldTickets)
            throw new AppError(
               "Total seats cannot be less than confirmed tickets sold",
               StatusCodes.BAD_REQUEST,
            );

         updateData.available_seats = data.total_seats - soldTickets;
      }

      const updated = await eventRepository.update(eventId, updateData, client);
      if (!updated) throw new Error("Failed to update event");

      return updated;
   });
};

const deleteEvent = async (eventId: number, userId: number) => {
   return withTransaction(async (client) => {
      const event = await eventRepository.lockById(eventId, client);
      if (!event) throw new AppError("Event not found", StatusCodes.NOT_FOUND);

      if (event.organizer_id !== userId)
         throw new AppError("Unauthorized action", StatusCodes.FORBIDDEN);

      const confirmedTickets = await bookingRepository.countConfirmedTickets(eventId, client);
      if (confirmedTickets > 0)
         throw new AppError(
            "Cannot delete an event with confirmed bookings",
            StatusCodes.BAD_REQUEST,
         );

      const deleted = await eventRepository.delete(eventId, client);
      if (!deleted) throw new Error("Failed to delete event");

      return true;
   });
};

export const eventService = {
   createEvent,
   getAllEvents,
   getEventById,
   updateEvent,
   deleteEvent,
};
