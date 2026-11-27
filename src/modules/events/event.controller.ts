import type { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import { eventService } from "@/modules/events/event.service";
import { createEventSchema } from "@/modules/events/event.validation";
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

export const eventController = {
   createEvent,
   getAllEvents,
   getEventById,
};
