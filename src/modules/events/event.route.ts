import { Router } from "express";
import { authorize } from "@/middlewares/auth.middleware";
import { eventController } from "@/modules/events/event.controller";

const router = Router();

router.post("/", authorize("organizer"), eventController.createEvent);
router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getEventById);

export const eventRoutes = router;
