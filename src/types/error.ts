export interface FieldError {
   field: string;
   message: string;
}

export type ErrorResponse = {
   statusCode: number;
   message: string;
   errors?: FieldError[];
};
