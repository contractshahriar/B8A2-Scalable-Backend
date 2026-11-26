import express, { type Application, type Request, type Response } from "express";
import { corsMiddleware } from "@/config/cors";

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

export default app;
