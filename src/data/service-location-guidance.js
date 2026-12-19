/** @type {Record<string, {offer:string,outcome:string,context:string,priorities:string[],example:string,secondExample:string}>} */
export const serviceLocationGuidance = {
  'branding-design': {
    offer: 'branding and graphic design',
    outcome: 'build a recognisable visual identity and communicate their offer clearly',
    context:
      'Turn the information customers need into a consistent visual system, using the same type, colours and imagery across the relevant service menu, graphics and website. Review the wording with the business before preparing files for print or digital use.',
    priorities: [
      'Agree which offer details and contact information every asset should carry.',
      'Prepare reusable brand templates for the formats customers actually encounter.',
    ],
    example:
      'design a branded information card with the relevant offer, availability and contact route',
    secondExample:
      'A business introducing a new service could coordinate its launch graphic, service menu and website imagery so the same approved offer is recognisable on each channel.',
  },
  'social-media-video': {
    offer: 'social media content and video editing',
    outcome: 'turn useful content into customer conversations, bookings and orders',
    context:
      'Build a content calendar around the questions customers ask before visiting or booking. Use approved pictures and footage to demonstrate the offer, then connect the caption or video to a current enquiry, reservation or product page.',
    priorities: [
      'Plan posts around the customer decision and confirm the accuracy of each offer.',
      'Agree who supplies footage and measure responses that lead to genuine enquiries.',
    ],
    example:
      'create a short explanatory video and a companion post showing the information customers need to take the next step',
    secondExample:
      'A business could answer one recurring customer question in a Reel, share the relevant dates or availability in the caption and keep the linked landing page up to date.',
  },
  'websites-online-shops': {
    offer: 'website design and online shop development',
    outcome: 'make online enquiries, appointment bookings and orders easier',
    context:
      'Structure the website around this customer journey. Put the relevant service information beside the booking, quote or checkout action, and test the complete path on a phone. Agree the required forms and integrations before development.',
    priorities: [
      'Identify the information a visitor needs before contacting or ordering.',
      'Test the corresponding mobile contact, booking or checkout journey with realistic form details.',
    ],
    example:
      'build a focused page with the service details and a step that collects the information needed to handle the enquiry',
    secondExample:
      'A shop or appointment business could keep its availability, delivery or opening details close to its purchase or booking action so customers can check arrangements before proceeding.',
  },
  'paid-advertising': {
    offer: 'paid advertising and campaign management',
    outcome: 'attract relevant enquiries, bookings and sales from the areas they serve',
    context:
      'Use the actual offer and coverage to decide where a campaign should run and what a qualified response looks like. Match the advertisement to a useful destination, confirm conversion tracking where applicable and compare results with the business’s capacity and budget.',
    priorities: [
      'Define eligible audiences, realistic areas of coverage and the offer before launch.',
      'Review campaign cost and qualified outcomes using agreed measurements.',
    ],
    example:
      'run a focused ad linked to a page explaining the offer, with tracking for the appropriate enquiry or booking action',
    secondExample:
      'A service provider could compare enquiries by campaign and coverage area, then adjust its budget according to the appointments it can actually fulfil.',
  },
  'local-marketing': {
    offer: 'local marketing and business profile support',
    outcome: 'help customers find accurate business details and take the next step',
    context:
      'Keep the business’s genuine address or service coverage, availability and contact route consistent across its website and eligible business listings. Review which information customers need before travelling or requesting a visit, using the business details supplied by its owner.',
    priorities: [
      'Confirm verified business details, actual coverage and the eligibility of any local listing.',
      'Check that every contact or booking route reaches the correct team or location.',
    ],
    example:
      'update its website and eligible local listing with clear service information and the relevant contact or booking route',
    secondExample:
      'A company covering several neighbourhoods could describe its actual travel boundaries and how customers arrange a visit, using the same verified details across its public profiles.',
  },
  'seo-ai-search': {
    offer: 'SEO, answer engine optimisation and AI search support',
    outcome: 'improve search visibility and give customers clear, accurate answers',
    context:
      'Map this local decision to the questions customers ask in search and create useful content around the actual service. Check crawlable navigation, page descriptions and consistent business details, then review search and enquiry information to find meaningful improvements.',
    priorities: [
      'Identify the customer question and the existing page best suited to answering it.',
      'Publish accurate, visible service information and test that search systems can discover the relevant pages.',
    ],
    example:
      'publish a useful service page answering the practical questions customers ask before making an enquiry',
    secondExample:
      'A business with genuine service coverage could explain booking requirements, availability and what happens after an enquiry, then use search and customer feedback to identify missing answers.',
  },
};
