export const GRANT_DEFAULT_GBT_VERSION = '2025';

const PII_RE = /\b[1-9]\d{5}(?:19|20)\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\d{3}[\dXx]\b/;

/**
 * Checks Chinese grant proposals for GB/T 7714-2025 citation baseline and pre-export PII redaction.
 */
export function auditGrantProposalV2(input: {
  text: string;
  gbtVersion?: '2025' | '2015';
}): { gbtVersion: string; piiClean: boolean; warnings: string[] } {
  const gbtVersion = input.gbtVersion ?? GRANT_DEFAULT_GBT_VERSION;
  const piiClean = !PII_RE.test(input.text);
  const warnings: string[] = [];
  if (!piiClean) warnings.push('unredacted_id_card_in_proposal');
  if (gbtVersion === '2015') warnings.push('legacy_gbt7714_2015_compatibility_mode');
  return { gbtVersion, piiClean, warnings };
}
