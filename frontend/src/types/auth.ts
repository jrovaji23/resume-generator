export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin" | string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}
