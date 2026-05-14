export interface LoginRequest {
  username: string;
  password: string;
  expiresInMins?: number;
}

export interface AuthSession {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string;
  accessToken?: string;
  refreshToken?: string;
  token?: string;
}
