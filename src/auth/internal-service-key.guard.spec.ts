import { ExecutionContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InternalServiceKeyGuard } from './internal-service-key.guard';

describe('InternalServiceKeyGuard', () => {
  const makeContext = (headers: Record<string, string>): ExecutionContext => {
    return {
      switchToHttp: () => ({
        getRequest: () => ({ headers }),
      }),
    } as ExecutionContext;
  };

  it('allows request with valid internal key', () => {
    const cfg = { get: jest.fn().mockReturnValue('valid-key') } as unknown as ConfigService;
    const guard = new InternalServiceKeyGuard(cfg);

    expect(
      guard.canActivate(makeContext({ 'x-internal-service-key': 'valid-key' })),
    ).toBe(true);
  });

  it('rejects request with missing internal key', () => {
    const cfg = { get: jest.fn().mockReturnValue('valid-key') } as unknown as ConfigService;
    const guard = new InternalServiceKeyGuard(cfg);

    expect(() => guard.canActivate(makeContext({}))).toThrow();
  });
});