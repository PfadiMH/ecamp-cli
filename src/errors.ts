/**
 * Machine-readable errors. Every failure the CLI reports has a stable `code` and maps to a fixed exit code,
 * so scripts and agents can branch on them. Documented in docs/exit-codes.md.
 */
export const EXIT = {
  OK: 0,
  ERROR: 1, // unexpected / generic
  USAGE: 2, // bad arguments or options
  AUTH: 3, // not logged in, token expired and could not be refreshed, login failed
  NOT_FOUND: 4, // resource or name could not be resolved
  VALIDATION: 5, // the API rejected the payload (HTTP 422 / 400)
  FORBIDDEN: 6, // logged in, but not allowed (HTTP 403)
  CONFLICT: 7, // ambiguous name, or state conflict (HTTP 409)
  NETWORK: 8, // instance unreachable, timeout, 5xx
  CONFIRM: 10, // destructive action needs --yes (non-interactive) or the user said no
} as const

export type ErrorCode =
  | 'error'
  | 'usage'
  | 'auth_required'
  | 'auth_failed'
  | 'not_found'
  | 'validation'
  | 'forbidden'
  | 'ambiguous'
  | 'conflict'
  | 'network'
  | 'server'
  | 'confirmation_required'
  | 'aborted'

const EXIT_FOR: Record<ErrorCode, number> = {
  error: EXIT.ERROR,
  usage: EXIT.USAGE,
  auth_required: EXIT.AUTH,
  auth_failed: EXIT.AUTH,
  not_found: EXIT.NOT_FOUND,
  validation: EXIT.VALIDATION,
  forbidden: EXIT.FORBIDDEN,
  ambiguous: EXIT.CONFLICT,
  conflict: EXIT.CONFLICT,
  network: EXIT.NETWORK,
  server: EXIT.NETWORK,
  confirmation_required: EXIT.CONFIRM,
  aborted: EXIT.CONFIRM,
}

export interface Violation {
  propertyPath: string
  message: string
}

export class EcampError extends Error {
  readonly code: ErrorCode
  readonly status?: number
  readonly hint?: string
  readonly violations?: Violation[]
  readonly candidates?: { id: string; label: string }[]

  constructor(
    code: ErrorCode,
    message: string,
    extra: {
      status?: number
      hint?: string
      violations?: Violation[]
      candidates?: { id: string; label: string }[]
    } = {},
  ) {
    super(message)
    this.code = code
    this.status = extra.status
    this.hint = extra.hint
    this.violations = extra.violations
    this.candidates = extra.candidates
  }

  get exitCode(): number {
    return EXIT_FOR[this.code] ?? EXIT.ERROR
  }

  toJSON() {
    return {
      error: {
        code: this.code,
        message: this.message,
        ...(this.status !== undefined && { status: this.status }),
        ...(this.hint && { hint: this.hint }),
        ...(this.violations?.length && { violations: this.violations }),
        ...(this.candidates?.length && { candidates: this.candidates }),
      },
    }
  }
}

export function usage(message: string, hint?: string): EcampError {
  return new EcampError('usage', message, { hint })
}
