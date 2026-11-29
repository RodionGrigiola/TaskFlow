export function makeRegisterUser(
  overrides: Partial<{
    username: string;
    email: string;
    password: string;
    password_repeat: string;
  }> = {},
) {
  return {
    username: "testuser",
    email: "test@example.com",
    password: "Password123!",
    password_repeat: "Password123!",
    ...overrides,
  };
}
