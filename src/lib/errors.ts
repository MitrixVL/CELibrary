/** Thrown by every api function; `key` is an i18n key such as `errors.network`. */
export class ApiError extends Error {
  key: string;
  constructor(key: string, message?: string) {
    super(message ?? key);
    this.name = 'ApiError';
    this.key = key;
  }
}
