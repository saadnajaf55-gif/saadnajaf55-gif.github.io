/** @typedef {boolean | number | string} FeatureValue */

// The same definitions drive table rows and the short card highlights.
export const featureGroups = [
  {
    name: 'Website development',
    features: [
      {
        id: 'pages',
        label: 'Website pages',
        summary: 'Up to {n} website pages',
        singular: '1-page website',
      },
      { id: 'responsive', label: 'Mobile-responsive design' },
      { id: 'whatsapp', label: 'WhatsApp integration' },
      { id: 'forms', label: 'Contact forms' },
      { id: 'maps', label: 'Google Maps integration' },
      { id: 'socialIntegration', label: 'Social media integration' },
      { id: 'booking', label: 'Appointment booking integration' },
      { id: 'ecommerce', label: 'Ecommerce functionality' },
      {
        id: 'products',
        label: 'Initial product listings',
        summary: 'Up to {n} initial product listings',
      },
    ],
  },
  {
    name: 'Hosting and maintenance',
    features: [
      { id: 'hosting', label: 'Website hosting' },
      { id: 'ssl', label: 'SSL certificate' },
      { id: 'maintenance', label: 'Website maintenance' },
      {
        id: 'updates',
        label: 'Website content updates per month',
        summary: '{n} monthly website updates',
        singular: '1 monthly website update',
      },
    ],
  },
  {
    name: 'Social media and content',
    features: [
      {
        id: 'platforms',
        label: 'Social media platforms',
        summary: '{n} social media platforms',
        singular: '1 social media platform',
      },
      { id: 'posts', label: 'Graphic posts per month', summary: '{n} monthly graphic posts' },
      { id: 'reels', label: 'Edited Reels per month', summary: '{n} monthly edited Reels' },
      { id: 'stories', label: 'Stories per month', summary: '{n} monthly Stories' },
      { id: 'branding', label: 'Branded graphic design' },
      { id: 'captions', label: 'Captions' },
      { id: 'hashtags', label: 'Hashtags' },
      { id: 'scheduling', label: 'Content scheduling' },
      { id: 'calendar', label: 'Monthly content calendar' },
      { id: 'socialProfile', label: 'Social media profiles', summary: 'Social media profile {n}' },
      { id: 'strategy', label: 'Marketing strategy', summary: '{n} marketing strategy' },
      { id: 'competitors', label: 'Competitor research' },
      { id: 'community', label: 'Community management', summary: '{n} community management' },
    ],
  },
  {
    name: 'Search optimisation',
    features: [
      { id: 'seo', label: 'Search Engine Optimisation (SEO)' },
      { id: 'localSeo', label: 'Local SEO' },
      { id: 'aeo', label: 'Answer Engine Optimisation (AEO)' },
      { id: 'geo', label: 'Generative Engine Optimisation (GEO)' },
      {
        id: 'businessProfile',
        label: 'Google Business Profile',
        summary: 'Google Business Profile {n}',
      },
      {
        id: 'articles',
        label: 'SEO articles per month',
        summary: '{n} monthly SEO articles',
        singular: '1 monthly SEO article',
      },
      { id: 'searchConsole', label: 'Google Search Console setup' },
    ],
  },
  {
    name: 'Paid advertising',
    features: [
      {
        id: 'campaigns',
        label: 'Paid advertising campaigns per month',
        summary: 'Up to {n} paid campaigns/month',
        singular: '1 paid advertising campaign/month',
      },
      { id: 'metaAds', label: 'Meta Ads management' },
      { id: 'googleAds', label: 'Google Ads management' },
      { id: 'leadGeneration', label: 'WhatsApp lead generation campaigns' },
      { id: 'retargeting', label: 'Audience retargeting' },
    ],
  },
  {
    name: 'Reporting and support',
    features: [
      { id: 'analytics', label: 'Google Analytics setup' },
      { id: 'conversions', label: 'Conversion tracking' },
      {
        id: 'report',
        label: 'Monthly performance report',
        summary: '{n} monthly performance report',
      },
      {
        id: 'meeting',
        label: 'Monthly strategy meeting',
        summary: '{n}-minute monthly strategy meeting',
      },
    ],
  },
];

/** @param {string} id @param {FeatureValue} value */
export function featureSummary(id, value) {
  const feature = featureGroups.flatMap(({ features }) => features).find((row) => row.id === id);
  if (!feature) throw new Error(`Unknown package feature ${id}`);
  if (value === true || value === 'Included') return feature.label;
  if (value === 1 && feature.singular) return feature.singular;
  if (feature.summary) return feature.summary.replace('{n}', String(value));
  return `${value} ${feature.label}`;
}
