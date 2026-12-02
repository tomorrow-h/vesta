export interface AuthUser {
  id?: number | string;
  fullName?: string;
  name?: string;
  username?: string;
  email?: string;
  role: string;
}

export interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (credentials: Record<string, string>) => Promise<AuthUser>;
  logout: () => Promise<void>;
}
