import express, { type Application, type Request, type Response } from "express";
import { corsMiddleware } from "@/config/cors";
import { errorHandler } from "@/middlewares/error.middleware";
import { notFoundRouteHandler } from "@/middlewares/not-found.middleware";
import { authRoutes } from "@/modules/auth/auth.route";
import { bookingRoutes } from "@/modules/bookings/booking.route";
import { eventRoutes } from "@/modules/events/event.route";

const app: Application = express();

// Middlewares
app.use(corsMiddleware);
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/", (_: Request, res: Response) => {
   res.json({ message: "Server is running!" });
});

// API Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/events", eventRoutes);
app.use("/api/v1/bookings", bookingRoutes);

// Handle unknown routes (404)
app.use(notFoundRouteHandler);

// Handle all errors
app.use(errorHandler);

export default app;
