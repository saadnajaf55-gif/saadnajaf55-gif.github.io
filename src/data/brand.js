import { whatsappBusinessNumber } from './booking.js';

export const siteName = 'SK Visual Studio';
export const brandTagline = 'Your partner in business growth';
export const brandDescription =
  'SK Visual Studio is a digital marketing agency providing branding, graphic design, websites, ecommerce, social media, video editing, paid advertising, local marketing, SEO, AEO and GEO for small businesses.';

// Business Profile details confirmed on 23 December 2026. Services are delivered remotely.
export const businessProfile = {
  mapsHref:
    'https://www.google.com/maps/place/SK+Visual+Studio/data=!4m2!3m1!1s0x0:0x17e507ed710c3223',
  reviewHref: 'https://g.page/r/CSMyDHHtB-UXECE/review',
  telephone: `+${whatsappBusinessNumber}`,
  serviceAreas: ['United States', 'United Kingdom', 'Canada', 'Australia', 'Pakistan'],
  hours: {
    label: 'Open 24 hours every day',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: '00:00',
    closes: '23:59',
  },
};

export const businessServiceAreaLabel = new Intl.ListFormat('en-GB').format(
  businessProfile.serviceAreas,
);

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
