export const searchService = {
  id: 'seo-ai-search',
  name: 'SEO & AI Search',
  menuDescription: 'Help customers discover you in search and AI tools.',
  expandedName: 'Search Engine Optimisation & Artificial Intelligence Search',
  description:
    'Help customers find you with search engine optimisation (SEO), get answers with answer engine optimisation (AEO) and discover your services through generative engine optimisation (GEO).',
  featured: false,
  details: [
    {
      name: 'Search Engine Optimisation (SEO)',
      description:
        'Help customers find you on Google Search and Maps when they’re looking for businesses like yours nearby.',
    },
    {
      name: 'Answer Engine Optimisation (AEO)',
      description:
        'Make common questions about prices, opening hours and booking easy to answer so customers can decide whether to visit, call or book.',
    },
    {
      name: 'Generative Engine Optimisation (GEO)',
      description:
        'Give AI search tools clear, accurate information about what you offer and where you operate, so they can better describe your business to potential customers.',
    },
  ],
};

export const services = [
  {
    id: 'branding-design',
    name: 'Branding & Design',
    menuDescription: 'Build a recognisable visual identity for your business.',
    description:
      'Build a brand customers recognise, from your shop signage and packaging to your social posts.',
  },
  {
    id: 'social-media-video',
    name: 'Social Media & Video',
    menuDescription: 'Create consistent posts and short videos.',
    description:
      'Show what makes your business worth visiting with posts and short videos that give people a reason to get in touch.',
    featured: true,
  },
  {
    id: 'websites-online-shops',
    name: 'Websites & Online Shops',
    menuDescription: 'Build mobile-friendly websites and online shops.',
    description:
      'Make it easy for customers to browse your services, book an appointment or place an order from their phone.',
    featured: true,
  },
  {
    id: 'paid-advertising',
    name: 'Paid Advertising',
    menuDescription: 'Reach relevant customers through targeted campaigns.',
    description:
      'Reach people in the areas you serve with campaigns designed to bring in enquiries, bookings or orders.',
    featured: true,
  },
  {
    id: 'local-marketing',
    name: 'Local Marketing',
    menuDescription: 'Help nearby customers find and contact your business.',
    description:
      'Help nearby customers find you in search and on maps, check your opening hours and contact you on WhatsApp.',
  },
  searchService,
];
