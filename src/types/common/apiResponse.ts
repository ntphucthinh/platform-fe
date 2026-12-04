export interface ApiError {
  message?: string;
  body?: {
    error?: string;
    message?: string;
    msg?: string;
  };
}
