export interface CreateRefreshToken {
  user_id: string;
  token_hash: string;
  expires_at: Date;
}

export interface RefreshTokenRow {
  id: string;
  user_id: string;
  token_hash: string;
  expires_at: Date;
  created_at: Date;
  revoked_at: Date | null;
}
