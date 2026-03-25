export interface AppError {
  message: string;
  status: number;
  errors?: { [key: string]: string[] }; // Erros por campo
  originalError?: any; 
}