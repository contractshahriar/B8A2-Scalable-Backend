import { StatusCodes } from "http-status-codes";
import type { CreateEventInput } from "@/modules/events/event.interface";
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

export const eventService = {
   createEvent,
   getAllEvents,
   getEventById,
};
