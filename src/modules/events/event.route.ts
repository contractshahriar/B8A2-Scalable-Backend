import { Router } from "express";
import { authorize } from "@/middlewares/auth.middleware";
import { eventController } from "@/modules/events/event.controller";

const router = Router();

router
   .route("/")
   .post(authorize("organizer"), eventController.createEvent)
   .get(eventController.getAllEvents);

router
   .route("/:id")
   .get(eventController.getEventById)
   .patch(authorize("organizer"), eventController.updateEvent)
   .delete(authorize("organizer"), eventController.deleteEvent);

export const eventRoutes = router;
