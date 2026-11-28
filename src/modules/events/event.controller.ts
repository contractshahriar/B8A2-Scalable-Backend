import type { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import { eventService } from "@/modules/events/event.service";
import { createEventSchema, updateEventSchema } from "@/modules/events/event.validation";
import { getAuthenticatedUser } from "@/utils/auth";
import { idSchema, searchSchema } from "@/utils/validation";

const createEvent: RequestHandler = async (req, res) => {
   const user = getAuthenticatedUser(req);
   const payload = createEventSchema.parse(req.body);

   const result = await eventService.createEvent(payload, user.id);

   return res.status(StatusCodes.CREATED).json({
      success: true,
      message: "Event created successfully",
      data: result,
   });
};

const getAllEvents: RequestHandler = async (req, res) => {
   const search = searchSchema.parse(req.query.search);

   const events = await eventService.getAllEvents(search);

   return res.status(StatusCodes.OK).json({
      success: true,
      message: "Events retrieved successfully",
      data: events,
   });
};

const getEventById: RequestHandler = async (req, res) => {
   const id = idSchema("Event").parse(req.params.id);

   const event = await eventService.getEventById(id);

   return res.status(StatusCodes.OK).json({
      success: true,
      message: "Event retrieved successfully",
      data: event,
   });
};

const updateEvent: RequestHandler = async (req, res) => {
   const id = idSchema("Event").parse(req.params.id);
   const user = getAuthenticatedUser(req);
   const payload = updateEventSchema.parse(req.body);

   const event = await eventService.updateEvent(payload, Number(id), user.id);

   return res.status(StatusCodes.OK).json({
      success: true,
      message: "Event updated successfully",
      data: event,
   });
};

const deleteEvent: RequestHandler = async (req, res) => {
   const id = idSchema("Event").parse(req.params.id);
   const user = getAuthenticatedUser(req);

   await eventService.deleteEvent(id, user.id);

   return res.status(StatusCodes.OK).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
   });
};

export const eventController = {
   createEvent,
   getAllEvents,
   getEventById,
   updateEvent,
   deleteEvent,
};
