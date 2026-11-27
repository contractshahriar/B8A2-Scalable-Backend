import path from "node:path";
import dotenv from "dotenv";
import { envSchema } from "@/config/schema";

dotenv.config({
   path: path.join(process.cwd(), ".env"),
});

const env = envSchema.parse(process.env);

const config = {
   port: env.PORT,
   node_env: env.NODE_ENV,
   allowed_origins: env.CLIENT_URL,

   connection_string: env.DATABASE_URL,

   salt_rounds: 12,
   jwt_secret: env.JWT_SECRET,
   jwt_expires_in: env.JWT_EXPIRES_IN,
};

export default config;
