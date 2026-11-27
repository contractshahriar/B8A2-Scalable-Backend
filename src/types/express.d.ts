declare global {
   type UserRole = "attendee" | "organizer";
   type UserRoleRecord = { role: UserRole };

   namespace Express {
      interface Request {
         user?: {
            id: number;
            role: UserRole;
         };
      }
   }
}

export {};
