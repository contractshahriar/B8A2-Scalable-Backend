import { pool } from "@/db";
import type { AuthRecord, AuthUser, SignupInput } from "@/modules/auth/auth.interface";

const findUserByEmail = async (email: string) => {
   const result = await pool.query<AuthRecord>(
      `
      SELECT id, name, email, password, role
      FROM users
      WHERE email = $1
      `,
      [email],
   );

   return result.rows[0] ?? null;
};

const createUser = async (data: SignupInput) => {
   const { name, email, password, role } = data;

   const result = await pool.query<AuthUser>(
      `
      INSERT INTO users (name,email,password,role)
      VALUES ($1, $2, $3, COALESCE($4, 'attendee'))
      RETURNING id, name, email, role, created_at, updated_at
      `,
      [name, email, password, role],
   );

   return result.rows[0] ?? null;
};

export const authRepository = {
   findUserByEmail,
   createUser,
};
