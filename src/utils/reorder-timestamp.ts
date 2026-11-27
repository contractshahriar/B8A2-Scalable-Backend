export const reorderTimestamps = <T extends object>(data: T): T => {
   const { created_at, updated_at, ...rest } = data as T & {
      created_at?: unknown;
      updated_at?: unknown;
   };

   return {
      ...rest,
      ...(created_at !== undefined && { created_at }),
      ...(updated_at !== undefined && { updated_at }),
   } as T;
};
