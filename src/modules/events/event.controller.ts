import type { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import { eventService } from "@/modules/events/event.service";
import { createEventSchema } from "@/modules/events/event.validation";
import { getAuthenticatedUser } from "@/utils/auth";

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

export const eventController = {
   createEvent,
};
