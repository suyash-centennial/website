// Firm details used across the site. Edit here, not in the pages.
export const SITE = {
  name: 'Centennial Advisory',
  // Keep false until launch so search engines skip the preview. Set true when the real domain goes live.
  indexable: false,
  description:
    'Centennial Advisory provides strategic and policy advice, independent evaluation and rigorous analysis to multilateral development banks, United Nations agencies, global funds, governments and other development partners.',
  location: 'Washington DC',
  email: 'contact@centennial-advisory.com',
  // Where the expert network form posts (multipart form data, including the CV file).
  // Empty: the form opens an email to `email` with the details filled in and asks the sender to attach their CV.
  expertFormEndpoint: '/api/expert-network',
};

export const NAV = [
  { href: '/', label: 'Home' },
  { href: '/about/', label: 'About Us' },
  { href: '/services/', label: 'Our Expertise' },
  { href: '/experience/', label: 'Our Work' },
  { href: '/people/', label: 'Our People' },
  { href: '/publications/', label: 'Insights & Publications' },
  { href: '/contact/', label: 'Contact' },
];

// Order follows the EOI client sentence. h = display height in px, set per logo to balance visual weight.
export const INSTITUTIONS = [
  { name: 'African Development Bank', logo: 'afdb', h: 44 },
  { name: 'Asian Development Bank', logo: 'asdb', h: 44 },
  { name: 'CAF, Development Bank of Latin America and the Caribbean', logo: 'caf', h: 36 },
  { name: 'International Fund for Agricultural Development', logo: 'ifad', h: 50 },
  { name: 'Inter-American Development Bank', logo: 'idb', h: 32 },
  { name: 'Japan International Cooperation Agency', logo: 'jica', h: 42 },
  { name: 'World Bank Group', logo: 'wbg', h: 24 },
  { name: 'Islamic Development Bank', logo: 'isdb', h: 42 },
  { name: 'OECD / MOPAN', logo: 'oecd', h: 28 },
  { name: 'United Nations Development Programme', logo: 'undp', h: 52 },
  { name: 'Food and Agriculture Organization', logo: 'fao', h: 46 },
  { name: 'United Nations Environment Programme', logo: 'unep', h: 48 },
  { name: 'United Nations Capital Development Fund', logo: 'uncdf', h: 48 },
];
