/**
 * Stable, machine-routable failures for `dsh-grant-cn`.
 * @module dsh-grant-cn/errors
 */

import { HarnessError } from '@deepseek-ai/dsh-error'

/** Stable error codes. */
export type GrantErrorCode =
  | 'INVALID_INPUT'
  | 'NOT_FOUND'
  | 'PATH_ESCAPE'
  | 'NOT_A_FILE'
  | 'NOT_A_DIRECTORY'
  | 'TOO_LARGE'
  | 'UNSUPPORTED_FILE'
  | 'INVALID_CHECKLIST'
  | 'CONVERSION_FAILED'
  | 'REMOTE_HOST_UNSUPPORTED'
  | 'PERMISSION_DENIED'
  | 'IO_ERROR'
  | 'STORE_ERROR'

/** A domain failure; `code` is stable across releases. */
export class GrantError extends HarnessError {
  /**
   * @param code - stable error code.
   * @param message - readable explanation.
   * @param options - optional cause chain.
   */
  constructor(code: GrantErrorCode, message: string, options?: ErrorOptions) {
    super(message, code, options)
  }
}
