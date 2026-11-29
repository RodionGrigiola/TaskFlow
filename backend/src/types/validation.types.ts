export type validationTarget = "body" | "params" | "query";

export interface ValidationData {
  body?: unknown;
  params?: unknown;
  query?: unknown;
}

export interface ValidationLocals {
  validated?: ValidationData;
}
