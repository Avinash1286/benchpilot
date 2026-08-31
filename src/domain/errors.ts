export type DomainErrorCode =
  | 'UNSUPPORTED_BROWSER'
  | 'UNAUTHORIZED'
  | 'NOT_FOUND'
  | 'INVALID_INPUT'
  | 'REVISION_CONFLICT'
  | 'UNSAFE_SCOPE'
  | 'PROPOSAL_REQUIRED'
  | 'PROPOSAL_STALE'
  | 'RATE_LIMITED'
  | 'INTERNAL_ERROR';

export class DomainError extends Error {
  constructor(
    public readonly code: DomainErrorCode,
    message: string,
    public readonly retryable = false,
  ) {
    super(message);
    this.name = 'DomainError';
  }
}
