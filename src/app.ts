import express, { type Application, type Request, type Response } from "express";
import { corsMiddleware } from "@/config/cors";
import { errorHandler } from "@/middlewares/error.middleware";
import { notFoundRouteHandler } from "@/middlewares/not-found.middleware";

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

// Handle unknown routes (404)
app.use(notFoundRouteHandler);

// Handle all errors
app.use(errorHandler);

export default app;
