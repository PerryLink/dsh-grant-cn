import { describe, expect, it } from 'vitest';
import { auditGrantProposalV2 } from '../src/v2-grant-guard.js';

describe('dsh-grant-cn v2 GB/T 7714-2025 and PII guard', () => {
  it('defaults to 2025 standard and flags unredacted CN ID numbers', () => {
    const clean = auditGrantProposalV2({ text: '项目摘要与参考文献列表' });
    expect(clean.gbtVersion).toBe('2025');
    expect(clean.piiClean).toBe(true);

    const dirty = auditGrantProposalV2({ text: '身份证 11010519491231002X' });
    expect(dirty.piiClean).toBe(false);
  });
});
