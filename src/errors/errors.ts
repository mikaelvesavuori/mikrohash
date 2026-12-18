/**
 * @description Used when a string is either too short or too long.
 */
export class LengthNotWithinBoundsError extends Error {
  constructor(maximumLength: number) {
    const message = `Value must be between 1-${maximumLength} characters for the current encoding!`;
    super(message);
    this.name = 'LengthNotWithinBoundsError';
  }
}

/**
 * @description Used when an invalid or unknown encoding is provided.
 */
export class InvalidEncodingError extends Error {
  constructor(encoding: string) {
    const message = `Invalid encoding: ${encoding}! MikroHash supports: base64, base64url, hex, binary.`;
    super(message);
    this.name = 'InvalidEncodingError';
  }
}
