import { londonServiceLocations } from './service-locations/london.js';
import { newYorkServiceLocations } from './service-locations/new-york.js';
import { torontoServiceLocations } from './service-locations/toronto.js';
import { sydneyServiceLocations } from './service-locations/sydney.js';

const fullServiceOffer = [
  'branding-design',
  'social-media-video',
  'websites-online-shops',
  'paid-advertising',
  'local-marketing',
  'seo-ai-search',
];

// SK Visual Studio has confirmed remote delivery of all six services in its five target markets.
/** @type {Record<string, readonly string[]>} */
export const marketAvailability = {
  usa: fullServiceOffer,
  uk: fullServiceOffer,
  canada: fullServiceOffer,
  australia: fullServiceOffer,
  pakistan: fullServiceOffer,
};

/** @typedef {{service:string,market:string,location:string,title:string,headline:string,description:string,context:string,examples:string[],priorities:string[],faqs:{question:string,answer:string}[],source:{label:string,href:string},published:boolean}} ServiceLocation */

/** @type {ServiceLocation[]} */
export const serviceLocationEntries = [
  {
    service: 'branding-design',
    market: 'usa',
    location: 'new-york',
    published: true,
    title: 'Branding Services in New York | SK Visual Studio',
    headline: 'Branding and Graphic Design for New York Businesses',
    description:
      'SK Visual Studio helps New York businesses build a recognisable brand across storefront visuals, menus, packaging and digital channels through remote design support.',
    context:
      'New York has distinct commercial neighbourhoods across its five boroughs. A business operating in more than one neighbourhood needs a consistent identity while keeping branch details and locally relevant offers easy to distinguish. Start with the shared brand system, then produce variations for the storefront, menu and online channels where customers encounter it.',
    examples: [
      'A café with a Brooklyn location could use consistent menu and social templates while keeping opening hours and event details specific to that branch.',
      'A professional service business serving more than one borough could use a common visual identity across its proposals and website while identifying the appropriate contact route.',
    ],
    priorities: [
      'Build a reusable identity and visual system before creating branch-specific materials.',
      'Check the type sizes and layout for the intended physical and digital formats.',
      'Prepare campaign variants with accurate branch names, contact details and offer information.',
    ],
    faqs: [
      {
        question: 'Can you design materials for more than one New York location?',
        answer:
          'Yes. We can discuss a reusable design system with variations for each location, using the business details and production requirements you provide.',
      },
      {
        question: 'How do approvals work across time zones?',
        answer:
          'We coordinate design reviews remotely and agree suitable feedback windows before the project begins.',
      },
    ],
    source: {
      label: 'New York City Department of Small Business Services',
      href: 'https://a856-gbol.nyc.gov/GBOLWebsite/GreenBook/Details?orgId=2864',
    },
  },
  {
    service: 'branding-design',
    market: 'pakistan',
    location: 'lahore',
    published: true,
    title: 'Branding and Graphic Design Lahore | SK Visual Studio',
    headline: 'Branding and Graphic Design for Lahore Businesses',
    description:
      'SK Visual Studio creates brand and promotional designs for Lahore businesses, from shop materials to product visuals and social graphics that support customer recognition.',
    context:
      'A Lahore business promoting products or appointments through both its physical shop and social accounts can make the customer journey clearer with one consistent visual language. When the customer audience uses Urdu and English, reserve space for reviewed translations and check that the typography remains readable. Confirm the address format and postal code supplied by the business before finalising printed material.',
    examples: [
      'A salon could use matching service-menu graphics, consultation cards and a booking announcement, with approved Urdu or English copy where useful.',
      'A clothing shop could prepare packaging and a reusable collection announcement template, with consistent product names and visual style.',
    ],
    priorities: [
      'Agree which languages and formats the brand actually needs.',
      'Create a compact set of templates for recurring launches and offers.',
      'Check contact information and artwork dimensions before export for printing.',
    ],
    faqs: [
      {
        question: 'Can the designs include Urdu and English?',
        answer:
          'Tell us which languages your customers need and provide or approve the wording. We can plan the layout around the agreed copy.',
      },
      {
        question: 'Is packaging printing included?',
        answer:
          'Design scope and print-ready requirements are agreed separately. Printing and physical production are quoted by the chosen supplier.',
      },
    ],
    source: {
      label: 'Pakistan Post postcode directory',
      href: 'https://www.pakpost.gov.pk/postcodes.php',
    },
  },
  {
    service: 'social-media-video',
    market: 'uk',
    location: 'london',
    published: true,
    title: 'Social Media Agency London | SK Visual Studio',
    headline: 'Social Media Marketing for London Businesses',
    description:
      'SK Visual Studio creates branded posts and short edited videos for London businesses, connecting neighbourhood-focused content with practical booking, enquiry and visit information.',
    context:
      'London visitors may travel by Tube, rail, bus or on foot, so a local venue’s announcement can be more useful when it tells customers where to go and how to book. Agree a content calendar around real openings, availability or events and use your own footage to help people decide whether to visit. Check current transport directions before including them in a campaign.',
    examples: [
      'An independent café could publish a short menu preview with the actual branch and opening time, followed by a post featuring the booking or walk-in information.',
      'A salon could edit supplied styling footage into a short sequence, showing the treatment and directing viewers to the service and appointment page.',
    ],
    priorities: [
      'Plan posts around the correct branch, timings and real offers.',
      'Use supplied imagery and permission-cleared video footage.',
      'Review profile links so enquiries reach the right booking destination.',
    ],
    faqs: [
      {
        question: 'Can you edit Reels for a London shop or salon?',
        answer:
          'Yes. Share footage of your business and the location, service and booking details you want viewers to see. Standard edited Reels use supplied footage.',
      },
      {
        question: 'Do you publish different posts for different London branches?',
        answer:
          'We can plan branch-specific versions within the agreed content scope. Make sure each version names the right branch and links to the correct information.',
      },
    ],
    source: {
      label: 'Transport for London journey planner',
      href: 'https://tfl.gov.uk/plan-a-journey/',
    },
  },
  {
    service: 'websites-online-shops',
    market: 'uk',
    location: 'london',
    published: true,
    title: 'Website Development London | SK Visual Studio',
    headline: 'Website Development for London Businesses',
    description:
      'SK Visual Studio designs websites for London businesses that make it easy to check services, find the right location and enquire, book or order online.',
    context:
      'Customers deciding whether to visit a London venue often need specific travel and appointment information alongside the price or service description. On a website, give each genuine branch its own address and booking path and include useful travel or accessibility details where verified. An online shop should explain delivery and collection choices before checkout, rather than making shoppers enquire just to find them.',
    examples: [
      'An appointment-based business could pair a treatment page with the correct branch’s opening hours, nearest station and its booking link.',
      'A retailer planning local collection could display the pickup address, collection window and order instructions before customers commit.',
    ],
    priorities: [
      'Build mobile-friendly service pages around actual customer questions.',
      'Make branch, delivery and collection information easy to locate.',
      'Test contact, booking and checkout steps before launch.',
    ],
    faqs: [
      {
        question: 'Can my website include several London branches?',
        answer:
          'Yes. We can plan each genuine location’s address, opening hours, services and booking link within the agreed page allowance.',
      },
      {
        question: 'Do you offer ecommerce functionality?',
        answer:
          'Our higher website and combined packages include ecommerce. We agree the products, payment and fulfilment requirements before development.',
      },
    ],
    source: {
      label: 'Transport for London journey planner',
      href: 'https://tfl.gov.uk/plan-a-journey/',
    },
  },
  {
    service: 'paid-advertising',
    market: 'usa',
    location: 'new-york',
    published: true,
    title: 'Paid Advertising New York | SK Visual Studio',
    headline: 'Paid Advertising for New York Businesses',
    description:
      'SK Visual Studio helps New York businesses plan paid campaigns around the neighbourhoods and customers they can serve, with clear offers and measurable contact or booking actions.',
    context:
      'A New York campaign can reach a market much larger than the area a local business can actually serve. Define the real branch or travel coverage before choosing geographic targeting. Neighbourhood commercial districts are distinct, so use destination pages and offer details appropriate to the customer rather than sending every click to an unrelated generic page.',
    examples: [
      'A home-service team could target the ZIP codes it accepts and request ZIP code and project details in the quote form.',
      'A shop promoting an in-store event could use campaign creative naming the branch, dates and availability, linked to that specific event information.',
    ],
    priorities: [
      'Match the campaign location settings to the actual service coverage.',
      'Use an offer and landing page that agree on location, dates and eligibility.',
      'Measure useful enquiries or bookings alongside campaign costs.',
    ],
    faqs: [
      {
        question: 'Can we target specific New York neighbourhoods?',
        answer:
          'We can discuss suitable targeting on the chosen advertising platform based on your actual coverage and budget.',
      },
      {
        question: 'Are platform advertising costs included?',
        answer:
          'No. Our package covers the agreed management services. You pay the advertising platform directly for ad spend.',
      },
    ],
    source: {
      label: 'New York City Department of Small Business Services',
      href: 'https://a856-gbol.nyc.gov/GBOLWebsite/GreenBook/Details?orgId=2864',
    },
  },
  {
    service: 'local-marketing',
    market: 'uk',
    location: 'london',
    published: true,
    title: 'Local Marketing Services London | SK Visual Studio',
    headline: 'Local Marketing for London Businesses',
    description:
      'SK Visual Studio helps London businesses make their genuine branch details, local services and appointment options easier to discover through their website and eligible listings.',
    context:
      'A London business can serve customers from one or more branches, or travel to customers across a defined coverage area. A useful local marketing approach starts with accurate location details, the neighbourhood customers recognise, verified access information and the opening hours or service windows they can rely on. Travel directions should be current and relevant to the actual branch.',
    examples: [
      'A neighbourhood salon could align its website and eligible listing with the correct address, appointment link and verified nearby transport information.',
      'A mobile repair business could describe its genuine coverage and appointment arrangements, so customers can check whether a visit is possible.',
    ],
    priorities: [
      'Review and reconcile information across the website and eligible listings.',
      'Use real branch or service-area details with location-specific customer instructions.',
      'Make phone, appointment and WhatsApp options easy to find.',
    ],
    faqs: [
      {
        question: 'Can you help an eligible London business with Google Maps?',
        answer:
          'We can support eligible Google Business Profiles and associated website information. The client must meet the platform’s eligibility and verification conditions.',
      },
      {
        question: 'Do I need a page for every London borough?',
        answer:
          'Use location information where it helps customers understand actual services or branches. A repeated borough name alone does not give a visitor a useful reason for a separate page.',
      },
    ],
    source: {
      label: 'Transport for London journey planner',
      href: 'https://tfl.gov.uk/plan-a-journey/',
    },
  },
  {
    service: 'seo-ai-search',
    market: 'pakistan',
    location: 'karachi',
    published: true,
    title: 'SEO Services Karachi | SK Visual Studio',
    headline: 'SEO and AI Search for Karachi Businesses',
    description:
      'SK Visual Studio helps Karachi businesses explain their services, products and genuine delivery or appointment coverage through useful search content and clear customer answers.',
    context:
      'A Karachi business accepting orders through a website or WhatsApp can improve the clarity of its search content by explaining exactly what it sells, its actual delivery zones and how customers place an order. Official postal codes can help verify address details, while delivery coverage and charges need to come from the business itself. Use the same verified information across the website and eligible profiles.',
    examples: [
      'An online retailer could answer questions about product availability, accepted payment options, delivery coverage and how to place a WhatsApp order.',
      'A local clinic or appointment business could provide accurate service descriptions, location information and booking instructions without publishing unsupported claims.',
    ],
    priorities: [
      'Identify the real customer questions and service or product search intent.',
      'Publish clear, accurate delivery, appointment and contact information in static website content.',
      'Review metadata, Search Console and applicable local information for inconsistencies.',
    ],
    faqs: [
      {
        question: 'Can you optimise a Karachi business that takes WhatsApp orders?',
        answer:
          'Yes. We can discuss useful product or service pages, clear delivery information and understandable order instructions that reflect how your business actually operates.',
      },
      {
        question: 'Can you help my business appear in AI search?',
        answer:
          'We can make your business information more useful and understandable to AI-powered search tools. Rankings, citations and sales are not guaranteed.',
      },
    ],
    source: {
      label: 'Pakistan Post postcode directory',
      href: 'https://www.pakpost.gov.pk/postcodes.php',
    },
  },
  {
    service: 'seo-ai-search',
    market: 'australia',
    location: 'perth',
    published: true,
    title: 'AI SEO Perth | AEO & GEO Services | SK Visual Studio',
    headline: 'AI SEO Services for Perth Businesses',
    description:
      'SK Visual Studio provides AI SEO, AEO and GEO for Perth businesses, with technical SEO, clear website content and local search support delivered remotely.',
    context:
      'The City of Perth identifies hospitality, retail, technology and resources among its key sectors. A Northbridge restaurant needs customers to find its opening hours, menu and booking details, while a supplier serving Western Australian contractors needs to explain specifications, availability and how quotes work. AI search optimisation starts with those real customer questions. We combine a review of your website and Google search visibility with useful, accurate answers that can help customers researching services through Google AI Overviews, ChatGPT and other search tools.',
    examples: [
      'A Northbridge restaurant could publish an up-to-date menu, group booking requirements and trading hours alongside its reservation link, making the information consistent with its eligible Google Business Profile.',
      'A WA services business covering Perth and surrounding suburbs could explain its actual call-out boundaries, fees and quote process with permission-cleared project examples and clear contact options.',
    ],
    priorities: [
      'Review indexing, page titles, internal links and Australian search queries in Google Search Console to identify which existing service pages need attention.',
      'Identify the questions customers in Perth ask before buying, and improve the pages that answer them with current service details, useful examples and appropriate structured data.',
      'Keep eligible local business listings consistent with the website and develop credible evidence through genuine reviews, documented projects and relevant industry mentions.',
      'Where agreed, record a baseline of selected questions in AI search tools, including the date, sources and businesses mentioned, and repeat the checks alongside search performance and enquiries.',
    ],
    faqs: [
      {
        question: 'What is AI SEO for a Perth business?',
        answer:
          'AI SEO combines search engine optimisation (SEO), answer engine optimisation (AEO) and generative engine optimisation (GEO). We improve how search engines and AI tools can find, understand and reference accurate information about your business and services.',
      },
      {
        question: 'Can you help with Google AI Overviews and ChatGPT visibility?',
        answer:
          'We can review crawlable website content, improve service explanations and answer relevant customer questions so search and AI systems have useful information to work with. Each platform decides which businesses and sources it shows.',
      },
      {
        question: 'How is AI SEO performance measured?',
        answer:
          'We compare Australian search performance over time using Search Console and review enquiries where data is available. For agreed AI visibility checks, we record the questions, responses and cited sources so that changes can be compared consistently.',
      },
      {
        question: 'Which packages include AI SEO?',
        answer:
          'SEO, AEO and GEO are included in the Essential Web Development and Premium All-in-One plans. See the relevant packages on this page for current monthly and setup prices and discuss your requirements before choosing a plan.',
      },
      {
        question: 'Can you work with my business in Perth remotely?',
        answer:
          'Yes. SK Visual Studio works with Perth businesses online, using approved business information and agreed project requirements. We arrange consultations and feedback times with your team.',
      },
      {
        question: 'Can you guarantee a top-five search ranking in Perth?',
        answer:
          'Search rankings vary by query, location, device and competition. We assess your existing search data, agree practical improvements and review progress. A specific ranking or AI citation cannot be guaranteed.',
      },
    ],
    source: {
      label: 'City of Perth economic development and business support',
      href: 'https://www.perth.wa.gov.au/businesses/small-business-advice',
    },
  },
  {
    service: 'seo-ai-search',
    market: 'uk',
    location: 'bournemouth',
    published: true,
    title: 'SEO Bournemouth | Local & AI Search | SK Visual Studio',
    headline: 'SEO services for Bournemouth businesses',
    description:
      'SK Visual Studio helps Bournemouth businesses reach customers through Google Search, Maps and AI search tools. We work remotely to improve your website and make it easier to book or request a quote.',
    context:
      'Someone planning a day at the beach might search for a hut near Bournemouth Pier or ask which options are accessible. The Bournemouth visitor guide lists beach huts by location and includes accessibility information. If you offer a similar service, put the details customers need on the page where they can check availability and book.',
    examples: [
      'A seaside guesthouse could explain how to reach the beach from its entrance, where guests can park and how to request a room with step-free access.',
      'A plumber serving Bournemouth and Boscombe could list the areas covered, explain any call-out charge and tell customers what to include in a quote request.',
    ],
    priorities: [
      'Review search queries and check that Google can find and index the pages that answer them.',
      'Keep hours, contact details and service areas consistent across your website and Google Business Profile.',
      'Track enquiries and bookings from search so you can see which pages help customers take the next step.',
    ],
    faqs: [
      {
        question: 'Can you help my Bournemouth business appear in local searches?',
        answer:
          'Yes. We review how your website describes your services and the areas you cover. For eligible businesses, we also check that your Google Business Profile gives customers accurate details.',
      },
      {
        question: 'How do you improve visibility in AI search?',
        answer:
          'We use clear answers to customer questions, supported by current prices, policies and examples you approve. Search tools decide which sources to show.',
      },
    ],
    source: {
      label: 'Bournemouth visitor guide to beach hut hire',
      href: 'https://www.bournemouth.co.uk/things-to-do/beach-hut-hire',
    },
  },
  ...londonServiceLocations,
  ...newYorkServiceLocations,
  ...torontoServiceLocations,
  ...sydneyServiceLocations,
];
