export const siteName = 'SK Visual Studio';
export const brandTagline = 'Your partner in business growth';
export const brandDescription =
  'SK Visual Studio is a digital marketing agency providing branding, websites, social media, paid advertising, local marketing and SEO for small businesses.';

// Files in public/ keep a stable URL for search engines and social networks.
export const brandLogo = { src: '/logo.png', width: 600, height: 350 };
export const socialCard = {
  src: '/social-card.png',
  alt: 'SK Visual Studio logo',
  width: 1200,
  height: 630,
};

const socialHandle = 'theskvisualstudio';

export const socialProfiles = /** @type {const} */ ([
  { platform: 'Facebook', href: `https://www.facebook.com/${socialHandle}` },
  { platform: 'Instagram', href: `https://www.instagram.com/${socialHandle}/` },
  { platform: 'YouTube', href: `https://www.youtube.com/@${socialHandle}` },
  { platform: 'TikTok', href: `https://www.tiktok.com/@${socialHandle}` },
]);

export const internationalPartners = [
  { name: 'FinTaxTech Ltd', href: 'https://fintaxtech.co.uk/' },
];
