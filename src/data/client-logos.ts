// Logos shown for each client in the Our Work list and on assignment pages.
// `wordmark: true` when the logo already spells the name; otherwise the short name is shown beside it.
// Clients not listed here show their name only (logos still needed).
export type ClientLogo = { files: string[]; wordmark: boolean; label?: string };

export const CLIENT_LOGOS: Record<string, ClientLogo> = {
  'OECD / MOPAN': { files: ['oecd'], wordmark: true },
  JICA: { files: ['jica'], wordmark: true },
  'World Bank Group': { files: ['wbg'], wordmark: true },
  CAF: { files: ['caf'], wordmark: true },
  ADB: { files: ['asdb'], wordmark: true },
  AfDB: { files: ['afdb'], wordmark: false },
  IFAD: { files: ['ifad'], wordmark: false },
  FAO: { files: ['fao'], wordmark: false },
  IsDB: { files: ['isdb'], wordmark: false },
  // Sponsored or hosted by institutions we have logos for
  ICA: { files: ['afdb'], wordmark: false, label: 'ICA' },
  'Multiple sponsors': { files: ['caf', 'jica'], wordmark: false, label: 'and others' },
};
