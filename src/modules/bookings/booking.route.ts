import { Router } from "express";
import { authorize } from "@/middlewares/auth.middleware";
import { bookingController } from "@/modules/bookings/booking.controller";

const router = Router();
router.use(authorize("attendee", "organizer"));

router.post("/", bookingController.bookEvent);
router.get("/", bookingController.getUserBookings);
router.patch("/:id/cancel", bookingController.cancelBooking);

export const bookingRoutes = router;
