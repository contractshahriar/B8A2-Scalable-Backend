import type { CreateEventInput } from "@/modules/events/event.interface";
import { eventRepository } from "@/modules/events/event.repository";

const createEvent = async (data: CreateEventInput, organizer: number) => {
   const event = await eventRepository.create(data, organizer);
   if (!event) throw new Error("Failed to create event");
   return event;
};

export const eventService = {
   createEvent,
};
