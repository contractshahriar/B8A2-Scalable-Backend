import { Router } from "express";
import { authorize } from "@/middlewares/auth.middleware";
import { eventController } from "@/modules/events/event.controller";

const router = Router();

router.post("/", authorize("organizer"), eventController.createEvent);

export const eventRoutes = router;
