/** @typedef {{name: string, monthly: number, setup: number, description: string, recommended: boolean, features: Record<string, import('./package-features.js').FeatureValue>, highlights: string[], exclusions?: string}} Package */
/** @typedef {{id: string, name: string, description: string, plans: Package[], setupTasks: string[], advertising?: boolean}} Category */

const tiers = {
  starter: { name: 'Starter', monthly: 99, setup: 249, recommended: false },
  essential: { name: 'Essential', monthly: 179, setup: 499, recommended: false },
  premium: { name: 'Premium', monthly: 299, setup: 999, recommended: true },
  elite: { name: 'Elite', monthly: 499, setup: 1499, recommended: false },
};

const noSearch = { seo: false, localSeo: false, aeo: false, geo: false };
const websiteBasics = {
  responsive: true,
  hosting: true,
  ssl: true,
  whatsapp: true,
  forms: true,
  maintenance: true,
  analytics: true,
};
const webStarter = {
  ...websiteBasics,
  ...noSearch,
  pages: 3,
  maps: true,
  socialIntegration: true,
  updates: 2,
  report: 'Basic',
};
const webEssential = {
  ...webStarter,
  pages: 7,
  updates: 5,
  searchConsole: true,
  seo: 'Included',
  localSeo: true,
  aeo: true,
  geo: true,
  businessProfile: 'Optimisation',
  booking: true,
  articles: 1,
  conversions: true,
  report: 'Detailed',
};
const webPremium = {
  ...webEssential,
  pages: 15,
  updates: 10,
  ecommerce: true,
  products: 30,
  articles: 2,
};

const socialStarter = {
  ...noSearch,
  platforms: 2,
  posts: 8,
  reels: 2,
  stories: 4,
  branding: true,
  captions: true,
  hashtags: true,
  scheduling: true,
  calendar: true,
  socialProfile: 'Setup',
  strategy: 'Basic',
  campaigns: 0,
  report: 'Basic',
};
const socialEssential = {
  ...socialStarter,
  platforms: 3,
  posts: 12,
  reels: 4,
  stories: 8,
  socialProfile: 'Optimisation',
  strategy: 'Detailed',
  competitors: true,
  businessProfile: 'Management',
  localSeo: true,
  campaigns: 1,
  metaAds: true,
  leadGeneration: true,
  community: 'Limited',
  meeting: 30,
  report: 'Detailed',
};
const socialPremium = {
  ...socialEssential,
  platforms: 4,
  posts: 20,
  reels: 8,
  stories: 12,
  campaigns: 3,
  googleAds: true,
  retargeting: true,
  community: 'Extended',
  meeting: 60,
};

const allStarter = {
  ...websiteBasics,
  ...noSearch,
  pages: 1,
  updates: 1,
  platforms: 1,
  posts: 4,
  reels: 0,
  captions: true,
  scheduling: true,
  calendar: true,
  campaigns: 0,
  report: 'Basic',
};
const allEssential = {
  ...allStarter,
  pages: 3,
  maps: true,
  updates: 2,
  platforms: 2,
  posts: 8,
  reels: 2,
  stories: 4,
  branding: true,
  hashtags: true,
  seo: 'Basic',
  businessProfile: 'Setup',
};
const allPremium = {
  ...allEssential,
  pages: 7,
  updates: 5,
  platforms: 3,
  posts: 12,
  reels: 4,
  stories: 8,
  branding: true,
  strategy: 'Detailed',
  competitors: true,
  searchConsole: true,
  seo: 'Included',
  localSeo: true,
  aeo: true,
  geo: true,
  businessProfile: 'Management',
  articles: 1,
  booking: true,
  conversions: true,
  campaigns: 1,
  metaAds: true,
  leadGeneration: true,
  community: 'Limited',
  meeting: 30,
  report: 'Detailed',
};
const allElite = {
  ...allPremium,
  pages: 15,
  updates: 10,
  platforms: 4,
  posts: 20,
  reels: 8,
  stories: 12,
  articles: 2,
  ecommerce: true,
  products: 30,
  campaigns: 3,
  googleAds: true,
  retargeting: true,
  community: 'Extended',
  meeting: 60,
};

/** @type {Category[]} */
export const categories = [
  {
    id: 'web-development',
    name: 'Web Development',
    description:
      'Build a professional website that helps customers discover your business, explore your services and get in touch.',
    plans: [
      {
        ...tiers.starter,
        description:
          'Get your business online with a professional website that makes it easy for customers to contact you.',
        exclusions: 'SEO, AEO and GEO services are excluded.',
        features: webStarter,
        highlights: [
          'pages',
          'responsive',
          'hosting',
          'ssl',
          'whatsapp',
          'forms',
          'maintenance',
          'updates',
        ],
      },
      {
        ...tiers.essential,
        description:
          'Help more customers discover your business through search and turn website visits into enquiries and appointments.',
        features: webEssential,
        highlights: ['pages', 'updates', 'seo', 'localSeo', 'aeo', 'geo', 'booking', 'articles'],
      },
      {
        ...tiers.premium,
        description:
          'Turn your website into a complete sales channel with online shopping, advanced search optimisation and ongoing support.',
        features: webPremium,
        highlights: [
          'pages',
          'updates',
          'ecommerce',
          'products',
          'articles',
          'localSeo',
          'aeo',
          'geo',
        ],
      },
    ],
    setupTasks: [
      'Discovery and planning',
      'Website design and development',
      'Hosting configuration',
      'Domain connection',
      'Initial content upload',
      'Integrations and testing',
    ],
  },
  {
    id: 'digital-marketing',
    name: 'Digital Marketing & Social Media',
    advertising: true,
    description:
      'Reach the right audience, build trust and turn online attention into enquiries, bookings and sales.',
    plans: [
      {
        ...tiers.starter,
        description:
          'Keep your business visible with consistent, professionally designed social media content.',
        exclusions: 'Paid advertising management, SEO, AEO and GEO are excluded.',
        features: socialStarter,
        highlights: [
          'platforms',
          'posts',
          'reels',
          'stories',
          'branding',
          'captions',
          'scheduling',
          'calendar',
        ],
      },
      {
        ...tiers.essential,
        description:
          'Reach more potential customers through engaging content and targeted advertising campaigns.',
        features: socialEssential,
        highlights: [
          'platforms',
          'posts',
          'reels',
          'stories',
          'campaigns',
          'metaAds',
          'localSeo',
          'meeting',
        ],
      },
      {
        ...tiers.premium,
        description:
          'Grow your audience and generate more opportunities through consistent content, targeted advertising and ongoing campaign optimisation.',
        features: socialPremium,
        highlights: [
          'platforms',
          'posts',
          'reels',
          'stories',
          'campaigns',
          'googleAds',
          'retargeting',
          'meeting',
        ],
      },
    ],
    setupTasks: [
      'Business and audience research',
      'Brand assessment',
      'Social media account setup',
      'Branded content templates',
      'Marketing strategy',
      'Content planning',
    ],
  },
  {
    id: 'all-in-one',
    name: 'All-in-One',
    advertising: true,
    description:
      'Your website, social media and digital marketing working together to help your business grow.',
    plans: [
      {
        ...tiers.starter,
        description:
          'Start your digital journey with a professional website and consistent social media content.',
        exclusions: 'SEO, AEO, GEO, paid advertising management and video editing are excluded.',
        features: allStarter,
        highlights: [
          'pages',
          'hosting',
          'ssl',
          'whatsapp',
          'updates',
          'platforms',
          'posts',
          'calendar',
        ],
      },
      {
        ...tiers.essential,
        monthly: 169,
        description:
          'Build a consistent digital presence with a professional website, branded graphics and short videos.',
        features: allEssential,
        highlights: [
          'pages',
          'updates',
          'platforms',
          'posts',
          'reels',
          'stories',
          'seo',
          'businessProfile',
        ],
      },
      {
        ...tiers.premium,
        description:
          'Attract more customers with a complete website, search optimisation, engaging content and targeted advertising.',
        features: allPremium,
        highlights: ['pages', 'platforms', 'posts', 'reels', 'articles', 'aeo', 'geo', 'campaigns'],
      },
      {
        ...tiers.elite,
        description:
          'Get comprehensive digital support for your growing business, from ecommerce and search visibility to advertising and content creation.',
        features: allElite,
        highlights: [
          'pages',
          'updates',
          'posts',
          'reels',
          'ecommerce',
          'products',
          'campaigns',
          'googleAds',
        ],
      },
    ],
    setupTasks: [
      'Website development',
      'Digital marketing setup',
      'Social media setup',
      'Branded content templates',
      'Initial strategy and planning',
      'Integrations and testing',
    ],
  },
];

export const defaultCategory = 'all-in-one';

/** @param {Pick<Package, 'monthly' | 'setup'>} plan */
export function firstPayment(plan) {
  return plan.monthly + plan.setup;
}

const plans = categories.flatMap((category) => category.plans);
export const startingPrice = {
  monthly: Math.min(...plans.map((plan) => plan.monthly)),
  setup: Math.min(...plans.map((plan) => plan.setup)),
};

/** @param {number} amount */
export function money(amount) {
  return `$${amount.toLocaleString('en-US')}`;
}
