import { Router } from "express";
import { authorize } from "@/middlewares/auth.middleware";
import { bookingController } from "@/modules/bookings/booking.controller";

const router = Router();
router.use(authorize("attendee", "organizer"));

router.route("/").post(bookingController.bookEvent);

export const bookingRoutes = router;
