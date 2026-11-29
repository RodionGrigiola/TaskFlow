export type UserRole = "user" | "admin";

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
}

export interface RegisterUserInput {
  username: string;
  email: string;
  password_hash: string;
}

export interface UserRow extends User {
  created_at: Date;
  updated_at: Date;
  password_hash: string;
  is_banned: boolean;
}

export interface AdminUser extends User {
  created_at: Date;
  updated_at: Date;
  is_banned: boolean;
}

export interface RegisterUserInputAdmin {
  username: string;
  email: string;
  password: string;
}

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
  is_banned: boolean;
}
