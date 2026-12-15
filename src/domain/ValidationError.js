/** 콘텐츠 규칙을 어겼을 때 던지는 예외. field로 어떤 값이 문제인지 알린다. */
export class ValidationError extends Error {
  constructor(field, message) {
    super(`[${field}] ${message}`);
    this.name = 'ValidationError';
    this.field = field;
  }
}
