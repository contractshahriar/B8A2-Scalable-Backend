import cors from "cors";
import config from "@/config";

const allowedOrigins = config.allowed_origins ?? [];

export const corsMiddleware = cors({
   origin: allowedOrigins,
   optionsSuccessStatus: 200,
   credentials: true,
});
