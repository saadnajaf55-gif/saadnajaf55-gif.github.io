/** @typedef {{headline:string, intro:string, deliverables:string[], benefits:string[], audiences:string[], process:string[], packages:{category:string,plan:string}[], packageNote:string, faqs:{question:string,answer:string}[], related:string[]}} ServiceDetail */

/** @type {Record<string, ServiceDetail>} */
export const serviceDetails = {
  'branding-design': {
    headline: 'Build a brand customers recognise and trust',
    intro:
      'SK Visual Studio helps businesses create a consistent visual identity across their shop, packaging, website and social channels, so customers can recognise them and understand what they offer.',
    deliverables: [
      'Logo and brand identity design',
      'Colour, typography and visual style guidance',
      'Branded social graphics and promotional materials',
      'Packaging, signage and stationery design for agreed project scopes',
    ],
    benefits: [
      'Make your business recognisable across customer touchpoints.',
      'Give customers a clear, consistent impression of your offer.',
      'Provide your team with reusable designs for promotions and customer communications.',
    ],
    audiences: [
      'Independent retailers and online shops',
      'Salons, restaurants and hospitality businesses',
      'Professional and home-service businesses',
    ],
    process: [
      'Understand your business, customers and existing materials.',
      'Agree a visual direction and the assets you need.',
      'Develop designs, gather feedback and prepare approved assets for their intended channels.',
    ],
    packages: [{ category: 'digital-marketing', plan: 'Starter' }],
    packageNote:
      'The Starter subscription includes ongoing branded social graphics. Logo, packaging and signage design are scoped and quoted separately.',
    faqs: [
      {
        question: 'Can you improve an existing brand?',
        answer:
          'Yes. Share your current artwork and what is working or causing problems. We can discuss a refresh or a new identity.',
      },
      {
        question: 'Can I use the designs across different channels?',
        answer:
          'We agree the intended outputs and formats before design begins, including where you need digital or print-ready files.',
      },
    ],
    related: ['social-media-video', 'websites-online-shops', 'local-marketing'],
  },
  'social-media-video': {
    headline: 'Turn social content into customer conversations',
    intro:
      'SK Visual Studio creates branded posts, Stories and short edited videos to help businesses show their products and services, build familiarity and encourage customers to enquire or book.',
    deliverables: [
      'A content calendar and branded graphic posts',
      'Short Reels and Stories using supplied footage',
      'Captions, scheduling and profile support based on the package',
      'Monthly reporting on agreed activity and results',
    ],
    benefits: [
      'Keep your business visible with consistent content.',
      'Show customers what they can expect before they visit.',
      'Direct attention towards a clear enquiry, booking or order.',
    ],
    audiences: [
      'Beauty and wellness businesses',
      'Restaurants, cafés and retail shops',
      'Service providers and local professionals',
    ],
    process: [
      'Agree content goals, platforms and target audience.',
      'Plan and prepare graphics and edited clips from your assets.',
      'Review, publish and improve the next content calendar using the available results.',
    ],
    packages: [
      { category: 'digital-marketing', plan: 'Starter' },
      { category: 'digital-marketing', plan: 'Essential' },
    ],
    packageNote:
      'Monthly allowances are set by the selected subscription. On-site photography and filming require a separate quote.',
    faqs: [
      {
        question: 'How are social posts counted?',
        answer:
          'Each original design counts as one post, even if it is adapted for multiple included platforms.',
      },
      {
        question: 'Do you produce videos from footage I provide?',
        answer:
          'Standard edited Reels use your supplied video footage. We can agree a separate scope for filming or more complex editing.',
      },
    ],
    related: ['branding-design', 'paid-advertising', 'websites-online-shops'],
  },
  'websites-online-shops': {
    headline: 'Turn website visits into enquiries and orders',
    intro:
      'SK Visual Studio designs mobile-friendly websites and online shops that explain your services, help customers make decisions and give them a clear way to contact you, book or buy.',
    deliverables: [
      'Responsive website design and development',
      'Contact forms, WhatsApp links and hosting according to the package',
      'Appointment booking and analytics integrations in applicable packages',
      'Ecommerce and product listings in applicable packages',
    ],
    benefits: [
      'Help customers find information quickly on their phone.',
      'Give enquiries and orders a straightforward route to your business.',
      'Make ongoing website content updates easier to manage.',
    ],
    audiences: [
      'Local businesses launching their first website',
      'Appointment-based services',
      'Retailers expanding into online sales',
    ],
    process: [
      'Agree your goals, page structure and required integrations.',
      'Design and build the site with your approved content.',
      'Test the customer journey, connect agreed tools and prepare the website for launch.',
    ],
    packages: [
      { category: 'web-development', plan: 'Starter' },
      { category: 'web-development', plan: 'Premium' },
    ],
    packageNote:
      'Starter covers a small professional website. The Premium website subscription includes ecommerce functionality and an initial product allowance.',
    faqs: [
      {
        question: 'Can you build an online shop?',
        answer:
          'Yes. Our Web Development Premium and All-in-One Elite subscriptions include ecommerce. We agree checkout, delivery and product requirements before building.',
      },
      {
        question: 'What does website maintenance include?',
        answer:
          'Hosting, maintenance and monthly content updates are defined by the chosen package. New functionality and extra pages can be quoted separately.',
      },
    ],
    related: ['branding-design', 'seo-ai-search', 'paid-advertising'],
  },
  'paid-advertising': {
    headline: 'Reach customers who are ready to take the next step',
    intro:
      'SK Visual Studio helps businesses plan and manage paid advertising on supported platforms, with relevant creative, appropriate geographic targeting and clear ways to measure enquiries and orders.',
    deliverables: [
      'Campaign planning and audience research',
      'Meta Ads campaign management in applicable packages',
      'Google Ads management in applicable higher tiers',
      'Campaign reporting, review and optimisation',
    ],
    benefits: [
      'Reach people within your actual service or delivery area.',
      'Connect each advertisement to a useful next step.',
      'Use campaign data to make informed decisions about your budget.',
    ],
    audiences: [
      'Local service businesses seeking enquiries',
      'Shops with clear products and offers',
      'Appointment-based and ecommerce businesses',
    ],
    process: [
      'Agree the objective, campaign offer, audience and budget.',
      'Prepare creative, destinations and tracking requirements.',
      'Review campaign activity and refine targeting and messages when evidence supports a change.',
    ],
    packages: [
      { category: 'digital-marketing', plan: 'Essential' },
      { category: 'digital-marketing', plan: 'Premium' },
    ],
    packageNote:
      'Advertising management is included in applicable plans. Advertising spend is paid separately to the platform.',
    faqs: [
      {
        question: 'Is advertising spend included?',
        answer:
          'Advertising budgets are separate from our management fees. The client pays the platform directly and retains control of their budget.',
      },
      {
        question: 'Can you guarantee a specific number of enquiries?',
        answer:
          'Campaign results depend on demand, the offer, the budget and other factors. We agree measurement goals and review the evidence as campaigns run.',
      },
    ],
    related: ['social-media-video', 'websites-online-shops', 'local-marketing'],
  },
  'local-marketing': {
    headline: 'Help nearby customers find and contact your business',
    intro:
      'SK Visual Studio helps local businesses make their opening hours, services, location information and contact options easy to find across their website, search and eligible business listings.',
    deliverables: [
      'Local search and business listing review',
      'Google Business Profile optimisation or management in applicable plans',
      'Consistent location, opening-hour and contact details',
      'Relevant website content and customer enquiry paths',
    ],
    benefits: [
      'Make it easier for customers to check your availability and location.',
      'Help people understand the areas your business can genuinely serve.',
      'Reduce friction when customers want to call, visit or book.',
    ],
    audiences: [
      'Shops, cafés and salons',
      'Local professionals and trades',
      'Businesses with multiple branches or genuine service areas',
    ],
    process: [
      'Confirm accurate business information, eligibility and customer coverage.',
      'Review listings and pages for gaps or inconsistencies.',
      'Agree changes and measure relevant local enquiries over time.',
    ],
    packages: [
      { category: 'digital-marketing', plan: 'Essential' },
      { category: 'web-development', plan: 'Essential' },
    ],
    packageNote:
      'These subscriptions include Local SEO and Google Business Profile support. Eligibility and verification remain subject to the platform requirements.',
    faqs: [
      {
        question: 'Can you help with a Google Business Profile?',
        answer:
          'We can support eligible businesses with accurate information and optimisation. The business must meet Google’s eligibility and verification requirements.',
      },
      {
        question: 'Can I list a location where I do not have a branch?',
        answer:
          'We use accurate business locations and genuine service coverage. We can discuss the appropriate way to describe the areas you serve.',
      },
    ],
    related: ['seo-ai-search', 'websites-online-shops', 'paid-advertising'],
  },
  'seo-ai-search': {
    headline: 'Make your business easier to discover in search',
    intro:
      'SK Visual Studio helps businesses make their websites easier for search engines, answer systems and AI-powered search tools to understand through accurate information, useful content and technically sound pages.',
    deliverables: [
      'Search Engine Optimisation (SEO) and website metadata review',
      'Answer Engine Optimisation (AEO) with clear answers to customer questions',
      'Generative Engine Optimisation (GEO) with accurate, contextual business information',
      'Search Console, local search support and content updates in applicable plans',
    ],
    benefits: [
      'Give customers useful answers when they research your offer.',
      'Make important service information easier to discover and interpret.',
      'Use search data to identify content and technical improvements.',
    ],
    audiences: [
      'Service businesses with clear customer questions',
      'Retailers and online shops',
      'Businesses investing in useful, original website content',
    ],
    process: [
      'Review the website, customer search intent and existing information.',
      'Prioritise technical, content and local discovery improvements.',
      'Implement agreed changes and review available search and enquiry data.',
    ],
    packages: [
      { category: 'web-development', plan: 'Essential' },
      { category: 'all-in-one', plan: 'Premium' },
    ],
    packageNote:
      'SEO, AEO and GEO are included in these plans. Starter subscriptions exclude these services.',
    faqs: [
      {
        question: 'What is the difference between SEO, AEO and GEO?',
        answer:
          'SEO helps search engines discover and understand websites. AEO focuses on clear answers to questions. GEO helps AI-powered search tools interpret trustworthy, accurate information.',
      },
      {
        question: 'Can you guarantee search rankings or AI citations?',
        answer:
          'No fixed ranking or citation is guaranteed. We focus on useful content, accurate information, technical quality and measurable improvements.',
      },
    ],
    related: ['local-marketing', 'websites-online-shops', 'branding-design'],
  },
};
