import app from "@/app";
import config from "@/config";
import { checkDatabaseConnection, initializeDatabase, pool } from "@/db";

const startServer = async () => {
   try {
      // Check database connection
      await checkDatabaseConnection();

      // Initialize database tables
      await initializeDatabase();

      // Start listening for incoming requests
      const server = app.listen(config.port, () => {
         console.log(`Server running at http://localhost:${config.port}`);
      });

      const shutdown = async () => {
         server.close(async () => {
            await pool.end();
            process.exit(0);
         });
      };

      process.on("SIGINT", shutdown);
      process.on("SIGTERM", shutdown);
   } catch (error) {
      // Handle startup failure
      console.error("Application startup failed:", error);
      await pool.end();
      process.exitCode = 1;
   }
};

if (process.env.VERCEL !== "1") {
   void startServer();
}

export { app };
export default app;
