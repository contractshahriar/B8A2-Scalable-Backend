import app from "@/app";
import config from "@/config";
import { checkDatabaseConnection, initializeDatabase, pool } from "@/db";

const main = async () => {
   try {
      // Check database connection
      await checkDatabaseConnection();

      // Initialize database tables
      await initializeDatabase();

      // Start listening for incoming requests
      app.listen(config.port, () => {
         console.log(`Server running at http://localhost:${config.port}`);
      });
   } catch (error) {
      // Handle startup failure
      console.error("Application startup failed:", error);
      await pool.end();
      process.exitCode = 1;
   }
};

main();
