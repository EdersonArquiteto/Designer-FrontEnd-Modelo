export enum AuthStatus {
  Idle = 'IDLE',
  Loading = 'LOADING',
  Authenticated = 'AUTHENTICATED',
  Error = 'ERROR'
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface AuthRequest {
  email: string;
  password: string;
}

