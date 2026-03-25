/** Alinhado ao backend ResetPasswordRequestDTO: Email, Token, NewPassword. */
export interface RecuperaSenhaRequest {
  email: string;
  token: string;
  newPassword: string;
}