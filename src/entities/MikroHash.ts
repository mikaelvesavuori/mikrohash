import { createHash } from 'node:crypto';

import { Encoding, MikroHashOptions } from '../interfaces/index.js';

import { InvalidEncodingError, LengthNotWithinBoundsError } from '../errors/errors.js';

const VALID_ENCODINGS: readonly Encoding[] = ['base64', 'base64url', 'hex', 'binary'];

// The maximum number of characters SHA-256 can generate per encoding.
const MAX_LENGTHS: Record<Encoding, number> = {
  binary: 32,
  hex: 64,
  base64: 44,
  base64url: 44
};

/**
 * @description Hash strings using the SHA-256 algorithm.
 * You may provide custom options for `length` and `encoding`.
 * @example
 * const mikroHash = new MikroHash();
 * mikroHash.hash('hello world');
 * const customHash = new MikroHash({ length: 32, encoding: 'hex' });
 * customHash.hash('hello world');
 */
export class MikroHash {
  private length: number = 16;
  private encoding: Encoding = 'base64url';

  constructor(options?: MikroHashOptions) {
    // Set the encoding first so length validation runs against the correct maximum.
    if (options?.encoding) this.setEncoding(options.encoding);
    if (options?.length !== undefined) this.setLength(options.length);
  }

  /**
   * @description Hash a string value. Optionally, pass a numeric `hashLength`.
   * Otherwise the length will fallback to the default value (16 unless reconfigured).
   * The encoding will always use the default encoding. To change it, first call
   * the `setEncoding()` method.
   * @example
   * const mikroHash = new MikroHash();
   * mikroHash.hash('hello world'); // Use default length and encoding
   * mikroHash.hash('hello world', 32); // Use custom length (32) and default encoding
   * mikroHash.setEncoding('hex'); // Switch to hex encoding
   * mikroHash.hash('hello world'); // Now it uses hex encoding and default length
   */
  public hash(value: string, hashLength?: number): string | Buffer {
    const length = hashLength ?? this.length;
    const maxLength = this.getMaxLength();

    this.validateLength(length, maxLength);

    const hash = createHash('sha256').update(value);

    if (this.encoding === 'binary') return hash.digest().subarray(0, length);

    return hash.digest(this.encoding).substring(0, length);
  }

  private getMaxLength() {
    return MAX_LENGTHS[this.encoding];
  }

  private validateLength(length: number, maxLength: number) {
    if (!Number.isInteger(length) || length < 1 || length > maxLength) {
      throw new LengthNotWithinBoundsError(maxLength);
    }
  }

  /**
   * @description Set the default length of hashes.
   * Must be an integer between 1 and the maximum length for the current encoding
   * (44 for base64/base64url, 64 for hex, 32 for binary).
   */
  public setLength(length: number) {
    const maxLength = this.getMaxLength();
    this.validateLength(length, maxLength);

    this.length = length;
  }

  /**
   * @description Set the default encoding of hashes.
   * Valid encodings are:
   * - `base64`
   * - `base64url`
   * - `hex`
   * - `binary`
   * @example
   * const mikroHash = new MikroHash({ encoding: 'hex' }); // Can be set during initialization
   * mikroHash.setEncoding('binary'); // Can also be changed post-initialization
   */
  public setEncoding(encoding: Encoding) {
    if (!VALID_ENCODINGS.includes(encoding)) throw new InvalidEncodingError(encoding);

    this.encoding = encoding;
  }
}
