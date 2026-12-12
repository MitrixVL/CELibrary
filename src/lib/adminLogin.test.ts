import { describe, expect, it } from 'vitest';
import { toAdminName, toLoginEmail } from './adminLogin';

describe('toLoginEmail', () => {
  it('turns a username into the internal address, in lower case', () => {
    expect(toLoginEmail('HKMSSH')).toBe('hkmssh@uosce.admin');
    expect(toLoginEmail('  hkmssh ')).toBe('hkmssh@uosce.admin');
  });

  it('leaves a full email as typed', () => {
    expect(toLoginEmail(' someone@example.com ')).toBe('someone@example.com');
  });
});

describe('toAdminName', () => {
  it('shows the username for an internal address', () => {
    expect(toAdminName('hkmssh@uosce.admin')).toBe('HKMSSH');
  });

  it('shows any other email unchanged', () => {
    expect(toAdminName('someone@example.com')).toBe('someone@example.com');
  });

  it('is empty without an email', () => {
    expect(toAdminName(undefined)).toBe('');
    expect(toAdminName(null)).toBe('');
  });
});
