import { servicesHref } from './navigation.js';
import { usStates } from './us-states.ts';

export interface LocalArea {
  name: string;
  slug: string;
  description?: string;
  goal: string;
  focus: string;
  guidance: string;
}

export interface Region extends LocalArea {
  cities: readonly { name: string; slug?: string }[];
}

export interface Market {
  name: string;
  slug: string;
  locale: string;
  description: string;
  focus: string;
  guidance: string;
  cities: readonly LocalArea[];
  regions?: readonly Region[];
}

export const locations: readonly [Market, ...Market[]] = [
  {
    name: 'USA',
    slug: 'usa',
    locale: 'en-US',
    description:
      'SK Visual Studio helps businesses in the USA attract customers through branding, websites, search, social media and paid advertising that support inquiries, bookings and sales.',
    focus: 'Get inquiries from the areas you serve',
    guidance:
      'For a business serving more than one ZIP code, show where your team travels and what customers can book in each area. Use the same coverage in your ad targeting and measure how many inquiries come from locations you can actually serve.',
    regions: usStates,
    // U.S. Census Bureau, incorporated places, July 2025: https://www.census.gov/data/tables/time-series/demo/popest/2020s-total-cities-and-towns.html
    // Oklahoma City and Miami are also included.
    cities: [
      {
        name: 'New York',
        slug: 'new-york',
        goal: 'turn neighborhood searches into store visits and bookings',
        focus: 'Help customers choose the right branch',
        guidance:
          'If you have locations in different boroughs, give each branch its own hours, directions and appointment link. Send people to the branch mentioned in the campaign so they can book without searching your site again.',
      },
      {
        name: 'Los Angeles',
        slug: 'los-angeles',
        goal: 'reach customers in the neighborhoods they can serve',
        focus: 'Qualify inquiries by service area',
        guidance:
          'If your team works on location, ask for the customer’s ZIP code and preferred date early in the quote form. Show your travel area on the landing page so customers can check availability before they enquire.',
      },
      {
        name: 'Chicago',
        slug: 'chicago',
        goal: 'turn seasonal campaigns into service requests',
        focus: 'Capture seasonal demand with a focused offer',
        guidance:
          'A home services business can use a dedicated landing page for seasonal maintenance. Show the work included, tell customers what to prepare for the visit and give them a clear way to request a time.',
      },
      {
        name: 'Houston',
        slug: 'houston',
        goal: 'bring in qualified project inquiries and quote requests',
        focus: 'Make project enquiries easier to assess',
        guidance:
          'For a service that requires an estimate, show the information you need before quoting, such as the property type or project size. Let customers share photos if those help your team respond with a useful estimate.',
      },
      {
        name: 'Phoenix',
        slug: 'phoenix',
        goal: 'turn local searches into scheduled service calls',
        focus: 'Set clear service windows',
        guidance:
          'For home services, show the hours customers can call, how urgent requests are handled and what appointment windows are available before they submit a form.',
      },
      {
        name: 'Philadelphia',
        slug: 'philadelphia',
        goal: 'turn neighborhood interest into store visits',
        focus: 'Show customers how to find the shop',
        guidance:
          'Pair the street address with the entrance, nearby transport options and any pickup instructions. Use a location-specific page when a campaign promotes just one branch.',
      },
      {
        name: 'San Antonio',
        slug: 'san-antonio',
        goal: 'convert online research into requests for estimates',
        focus: 'Show what goes into an estimate',
        guidance:
          'Give customers a short checklist of the measurements or photos that help your team quote. Explain how estimates are sent and how long they stay valid.',
      },
      {
        name: 'San Diego',
        slug: 'san-diego',
        goal: 'turn activity searches into reservations',
        focus: 'Explain what customers need for their booking',
        guidance:
          'For classes and rentals, show the meeting point, equipment included and any experience requirements. Include weather arrangements near the booking link.',
      },
      {
        name: 'Dallas',
        slug: 'dallas',
        goal: 'bring in inquiries that match their service area',
        focus: 'Match ad targeting to appointment coverage',
        guidance:
          'Show the ZIP codes your team serves and group ads by actual availability. Measure booked appointments by coverage area so costly campaigns can be improved.',
      },
      {
        name: 'Fort Worth',
        slug: 'fort-worth',
        goal: 'help customers compare service packages before contacting them',
        focus: 'Show the difference between packages',
        guidance:
          'Give each package a price or quote method, a list of inclusions and a clear next step. Link ads to the package named in the offer.',
      },
      {
        name: 'Jacksonville',
        slug: 'jacksonville',
        goal: 'make it easier to book a visit at the right address',
        focus: 'Make service boundaries easy to check',
        guidance:
          'Add a ZIP code field early in a booking form for mobile services. Tell customers how to arrange a visit if their property falls outside standard coverage.',
      },
      {
        name: 'Austin',
        slug: 'austin',
        goal: 'turn event announcements into registrations',
        focus: 'Connect social clips with current event listings',
        guidance:
          'Use one event page with up-to-date dates, session lengths and registration links. When a session sells out, offer a waitlist or a future date on that page.',
      },
      {
        name: 'San Jose',
        slug: 'san-jose',
        goal: 'help business buyers request a relevant consultation',
        focus: 'Describe who each service fits',
        guidance:
          'Show which business sizes and project types your team serves. Ask for the decision timeline and main objective so the first reply can be tailored to the project.',
      },
      {
        name: 'Charlotte',
        slug: 'charlotte',
        goal: 'help new customers request appointments confidently',
        focus: 'Prepare customers for a first visit',
        guidance:
          'Show the estimated appointment length, policies for rescheduling and any documents to bring. Repeat those details in the confirmation.',
      },
      {
        name: 'Columbus',
        slug: 'columbus',
        goal: 'turn product searches into online orders or pickup',
        focus: 'Make pickup availability easy to verify',
        guidance:
          'Show which products are available for same-day pickup and give customers an order number, collection window and location when the order is confirmed.',
      },
      {
        name: 'Indianapolis',
        slug: 'indianapolis',
        goal: 'capture inquiries from customers comparing contractors',
        focus: 'Put project examples next to quote requests',
        guidance:
          'Show photos and a concise scope for completed projects you can share. Label what was included so prospects can describe similar work in a quote request.',
      },
      {
        name: 'San Francisco',
        slug: 'san-francisco',
        goal: 'help customers compare locations and book online',
        focus: 'Give each branch an accurate booking page',
        guidance:
          'Use separate location pages when branches have different hours, services or appointments. Keep the branch name visible through booking and confirmation.',
      },
      {
        name: 'Seattle',
        slug: 'seattle',
        goal: 'turn social discovery into class bookings',
        focus: 'Give customers a useful first-class preview',
        guidance:
          'Use a short video to show what happens in class, then link to session size, equipment requirements and the schedule so newcomers can choose a slot.',
      },
      {
        name: 'Denver',
        slug: 'denver',
        goal: 'help customers choose and reserve the right rental',
        focus: 'Publish rental eligibility and return times',
        guidance:
          'Show sizes, deposit terms and return rules upfront. If availability changes by date, send the customer to the relevant booking screen from the product page.',
      },
      {
        name: 'Nashville',
        slug: 'nashville',
        goal: 'turn interest in live events into ticket purchases',
        focus: 'Make event details easy to find from an ad',
        guidance:
          'Show performance times, ticket tiers, any age restrictions and venue access information together. Update the same link if a show moves or sells out.',
      },
      {
        name: 'Oklahoma City',
        slug: 'oklahoma-city',
        goal: 'turn local searches into consultations and project enquiries',
        focus: 'Give prospects a clear consultation path',
        guidance:
          'Show which types of projects qualify for a consultation, how long the first meeting takes and whether the customer should bring photos or plans.',
      },
      {
        name: 'Miami',
        slug: 'miami',
        goal: 'help customers discover and reserve experiences online',
        focus: 'Make reservations clear before visitors arrive',
        guidance:
          'For a venue taking reservations, show the price, group limits and weather or cancellation terms. Link promotional videos directly to the advertised experience so visitors can check dates from their phone.',
      },
    ],
  },
  {
    name: 'UK',
    slug: 'uk',
    locale: 'en-GB',
    description:
      'SK Visual Studio helps businesses in the UK turn local searches, social content and paid campaigns into enquiries, appointments and online orders.',
    focus: 'Help customers check availability by postcode',
    guidance:
      'Give customers a simple way to check delivery or call-out coverage. Show prices in pounds when you publish them and make delivery charges or collection options clear before people reach checkout.',
    // UN World Urbanization Prospects 2025, 2026 projections: https://statisticstimes.com/demographics/city/uk-cities-population.php
    cities: [
      {
        name: 'London',
        slug: 'london',
        goal: 'turn neighbourhood searches into visits and online bookings',
        focus: 'Turn local searches into visits',
        guidance:
          'A shop or salon can put its opening hours, nearest transport stop, access information and booking link alongside its address. Mention the neighbourhood customers actually use to find you on pages and ads for that location.',
      },
      {
        name: 'Birmingham',
        slug: 'birmingham',
        goal: 'help buyers find their showroom and request a quote',
        focus: 'Connect online research with showroom visits',
        guidance:
          'Let shoppers browse representative products and compare options online before visiting. Publish showroom hours and parking information, and offer a way to reserve a consultation for larger purchases.',
      },
      {
        name: 'Manchester',
        slug: 'manchester',
        goal: 'turn event promotion into ticket sales and reservations',
        focus: 'Send event visitors to the right date',
        guidance:
          'Give each event a page with the date, venue, accessibility details and a direct ticket link. Reuse the event imagery in social posts so the person clicking through can recognise the listing immediately.',
      },
      {
        name: 'Liverpool',
        slug: 'liverpool',
        goal: 'turn local event searches into venue and ticket enquiries',
        focus: 'Describe the venue before customers buy',
        guidance:
          'Show where each event takes place, when doors open and whether tickets are seated or standing. Link to the event page from social posts and keep access information visible.',
      },
      {
        name: 'Leeds',
        slug: 'leeds',
        goal: 'bring in enquiries from customers comparing professional services',
        focus: 'Show what happens after the first enquiry',
        guidance:
          'A professional services page can explain who the service is for, what happens at the first meeting and what clients should bring. Use the enquiry form to collect the details your team actually needs for a reply.',
      },
      {
        name: 'Glasgow',
        slug: 'glasgow',
        goal: 'turn neighbourhood searches into visits, bookings and enquiries',
        focus: 'Guide customers from search to your door',
        guidance:
          'Show the neighbourhood, opening hours and public transport options on the same page as your booking link. For shops, add whether customers can collect an online order in person.',
      },
      {
        name: 'Newcastle upon Tyne',
        slug: 'newcastle-upon-tyne',
        goal: 'reach customers in the areas their team can visit',
        focus: 'Make call-out terms clear',
        guidance:
          'Show which postcodes qualify for a standard visit, any minimum charge and what happens when a customer is outside the area. Put the same conditions on your offers.',
      },
      {
        name: 'Nottingham',
        slug: 'nottingham',
        goal: 'help prospective customers choose and book a trial session',
        focus: 'Explain what a first session includes',
        guidance:
          'Put session length, group size and equipment requirements next to your timetable. Give customers a clear way to ask about suitability before committing to a recurring booking.',
      },
      {
        name: 'Bristol',
        slug: 'bristol',
        goal: 'turn interest in independent shops into orders and visits',
        focus: 'Connect product discovery with local collection',
        guidance:
          'Display local collection as an option on product pages. Explain the collection address, preparation time and how shoppers will know when the order is ready.',
      },
      {
        name: 'Sheffield',
        slug: 'sheffield',
        goal: 'attract buyers who need clear product specifications',
        focus: 'Make technical enquiries easier to handle',
        guidance:
          'List the dimensions, available materials and order quantities you can support. Let customers attach a drawing or specification when requesting a bespoke quote.',
      },
      {
        name: 'Leicester',
        slug: 'leicester',
        goal: 'help wholesale customers find products and request prices',
        focus: 'Give buyers a catalogue they can use',
        guidance:
          'Group products by category, give each item a clear reference and show what the minimum order covers. Include a trade enquiry route for a buyer with a shortlist.',
      },
      {
        name: 'Edinburgh',
        slug: 'edinburgh',
        goal: 'help customers compare dates, prices and booking options',
        focus: 'Answer common questions on the booking page',
        guidance:
          'For a class or tour, put start times, meeting points and any age or equipment requirements next to the booking link. Show what visitors can do if their preferred date is full.',
      },
      {
        name: 'Portsmouth',
        slug: 'portsmouth',
        goal: 'turn service searches into suitable workshop appointments',
        focus: 'Tell customers how to prepare for a workshop visit',
        guidance:
          'Publish drop-off times and the types of equipment you accept. Ask for the model and fault when customers book so your team can plan the visit.',
      },
      {
        name: 'Brighton',
        slug: 'brighton',
        goal: 'help customers discover and reserve time-sensitive experiences',
        focus: 'Keep experience availability visible',
        guidance:
          'Show whether an experience runs on fixed dates, accepts walk-ins or depends on the weather. Link customers to live availability from any promotion that mentions a date.',
      },
      {
        name: 'Belfast',
        slug: 'belfast',
        goal: 'help local shoppers choose delivery or shop collection',
        focus: 'Make the order handoff easy',
        guidance:
          'Confirm where shoppers can collect an order and whether accessible collection options are available. For delivered orders, show the estimated arrival window before checkout.',
      },
      {
        name: 'Coventry',
        slug: 'coventry',
        goal: 'turn project searches into more useful trade enquiries',
        focus: 'Show what the quote covers',
        guidance:
          'Explain what is included in installation or setup, and which parts depend on a site check. Ask for enough project detail to identify the right service in the first reply.',
      },
      {
        name: 'Cardiff',
        slug: 'cardiff',
        goal: 'help customers find venue information and make a reservation',
        focus: 'Keep booking information consistent across channels',
        guidance:
          'Publish the current menu or activity details, access information and booking terms on the venue page. If information is offered in Welsh and English, update both together.',
      },
      {
        name: 'Bournemouth',
        slug: 'bournemouth',
        goal: 'turn accommodation and experience searches into enquiries',
        focus: 'Answer practical questions before people book',
        guidance:
          'Give visitors arrival times, any parking options and cancellation terms next to booking information. Keep any seasonal restrictions visible on the page receiving campaign clicks.',
      },
      {
        name: 'Middlesbrough',
        slug: 'middlesbrough',
        goal: 'make technical service enquiries easier to submit',
        focus: 'Give customers a clear way to specify a job',
        guidance:
          'Offer enquiry fields for job type, urgency and materials or equipment involved. Tell customers if a photo or site visit will help you provide an estimate.',
      },
      {
        name: 'Southampton',
        slug: 'southampton',
        goal: 'turn searches from visitors into bookings and sales',
        focus: 'Make arrival and collection instructions easy to find',
        guidance:
          'State whether customers should meet at a storefront, collection point or separate venue. Include the address and expected arrival time in the booking confirmation.',
      },
    ],
  },
  {
    name: 'Canada',
    slug: 'canada',
    locale: 'en-CA',
    description:
      'SK Visual Studio helps businesses in Canada improve local discovery, promote their services and make it easier for customers to enquire or buy online.',
    focus: 'Make delivery and service coverage clear',
    guidance:
      'Distinguish local pickup from residential delivery or on-site service. If terms differ by province or postal code, show the applicable prices, order cutoffs and coverage before the customer commits.',
    // Statistics Canada, census metropolitan areas, July 2025: https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1710014801
    cities: [
      {
        name: 'Toronto',
        slug: 'toronto',
        goal: 'bring more local customers to the right location or booking page',
        focus: 'Distinguish city locations from nearby branches',
        guidance:
          'If you promote multiple locations, state which branch offers each service and show its next booking options. Keep the location name consistent from the first ad or search result through to the confirmation.',
      },
      {
        name: 'Montreal',
        slug: 'montreal',
        goal: 'help customers find store information and contact the right team',
        focus: 'Make the language of service clear',
        guidance:
          'If your team supports customers in French and English, make both choices easy to find and keep store hours and contact details consistent. Route each contact form to someone who can reply in that language.',
      },
      {
        name: 'Vancouver',
        slug: 'vancouver',
        goal: 'make local services and appointments easier to discover',
        focus: 'Make on-site appointment requirements clear',
        guidance:
          'For a mobile service, tell people whether they need to provide parking, building access or a loading area. Link a clearly described service from your campaign so they can choose the right appointment length.',
      },
      {
        name: 'Calgary',
        slug: 'calgary',
        goal: 'turn home-service searches into useful quote requests',
        focus: 'Show which jobs your crew can take',
        guidance:
          'Set out the types of property and work your crew handles before the estimate form. Add photos of completed work you have permission to share so customers can decide if it matches their project.',
      },
      {
        name: 'Ottawa',
        slug: 'ottawa',
        goal: 'help shoppers check stock and choose local pickup',
        focus: 'Show the steps for click and collect',
        guidance:
          'Let shoppers check what is available for pickup and tell them how long you will hold an order. Include collection hours and the pickup address on the product page and the order confirmation.',
      },
      {
        name: 'Edmonton',
        slug: 'edmonton',
        goal: 'turn local searches into qualified maintenance and repair requests',
        focus: 'Tell customers what jobs you can take',
        guidance:
          'Show repair categories and any service exclusions before the appointment form. Let people choose routine work or urgent repair so the team can respond accordingly.',
      },
      {
        name: 'Winnipeg',
        slug: 'winnipeg',
        goal: 'help local shoppers find available products and reserve pickup',
        focus: 'Make pickup instructions usable year-round',
        guidance:
          'State where customers should collect orders and how to contact the shop if opening hours change. Put separate delivery and pickup times on the order confirmation.',
      },
      {
        name: 'Quebec City',
        slug: 'quebec-city',
        goal: 'help customers compare services and make informed bookings',
        focus: 'Keep French and English booking details aligned',
        guidance:
          'If you publish both languages, give prices and booking terms the same prominence on each version. Let customers choose their preferred language when they get in touch.',
      },
      {
        name: 'Hamilton',
        slug: 'hamilton',
        goal: 'turn business searches into useful supplier enquiries',
        focus: 'Show buyers how to prepare a quote request',
        guidance:
          'List the specifications and order quantities needed for quotes. Offer downloadable product information where it helps buyers compare before contacting your team.',
      },
      {
        name: 'Kitchener–Cambridge–Waterloo',
        slug: 'kitchener-cambridge-waterloo',
        goal: 'reach customers across the three cities and direct them to the right team',
        focus: 'Show which locations handle each enquiry',
        guidance:
          'Keep addresses and booking calendars separate when locations differ. Use the campaign’s intended city in the confirmation so visitors know where to go.',
      },
      {
        name: 'London, Ontario',
        slug: 'london-ontario',
        goal: 'turn local searches into appointments for the right location',
        focus: 'Use the province to distinguish location details',
        guidance:
          'Use London, Ontario consistently in location listings and appointment confirmations. Give customers the exact address and a separate option for online consultations if available.',
      },
      {
        name: 'Halifax',
        slug: 'halifax',
        goal: 'help visitors and residents find current availability',
        focus: 'Make activity dates and meeting points easy to verify',
        guidance:
          'Show whether bookings start at a storefront or outdoor meeting point. State what happens when conditions change and keep the schedule current during busy periods.',
      },
      {
        name: 'St. Catharines–Niagara',
        slug: 'st-catharines-niagara',
        goal: 'give customers better information before reserving a visit',
        focus: 'Clarify which address a reservation covers',
        guidance:
          'If tours, tastings or services take place at several properties, show the venue address and the time needed between stops. Confirm the exact meeting point after booking.',
      },
      {
        name: 'Oshawa',
        slug: 'oshawa',
        goal: 'make local repair and pickup appointments easier to book',
        focus: 'Separate drop-off and collection steps',
        guidance:
          'Explain how customers receive a quote after drop-off and how they know a repair is ready. Put opening hours and after-hours arrangements in the confirmation.',
      },
      {
        name: 'Windsor',
        slug: 'windsor',
        goal: 'help trade customers find service coverage and request quotes',
        focus: 'Explain the service area in plain language',
        guidance:
          'List the areas you serve and any travel charges on the estimate page. If delivery or support terms differ for certain destinations, show those terms before accepting an order.',
      },
      {
        name: 'Victoria',
        slug: 'victoria',
        goal: 'turn local searches into visits and activity bookings',
        focus: 'Make arrival details clear to first-time visitors',
        guidance:
          'Tell visitors what to bring, how early to arrive and whether walk-ins are accepted. Include a direct route from the listing to current ticket or appointment availability.',
      },
      {
        name: 'Saskatoon',
        slug: 'saskatoon',
        goal: 'make showroom and professional service enquiries easier to complete',
        focus: 'Offer the right first step for each customer',
        guidance:
          'Let visitors choose between a short information call and an in-person consultation. Explain how long each takes and what information helps your team prepare.',
      },
      {
        name: 'Regina',
        slug: 'regina',
        goal: 'bring in project enquiries from their actual coverage area',
        focus: 'Make project timing easier to discuss',
        guidance:
          'Let prospects specify their preferred start date and how much flexibility they have. Show where your crew travels before customers spend time filling in a project form.',
      },
      {
        name: 'Kelowna',
        slug: 'kelowna',
        goal: 'turn seasonal interest into rentals, bookings and orders',
        focus: 'Keep seasonal availability in one place',
        guidance:
          'Use one current availability page for rentals or activities, with dates and any location changes. Link social promotions to that page so last season’s posts do not mislead customers.',
      },
      {
        name: 'Barrie',
        slug: 'barrie',
        goal: 'turn local searches into appointments and collection orders',
        focus: 'Tell visitors where and when to arrive',
        guidance:
          'Publish the correct entrance, hours and any appointment-only periods. Repeat pickup windows and contact details after customers reserve an item.',
      },
    ],
  },
  {
    name: 'Australia',
    slug: 'australia',
    locale: 'en-AU',
    description:
      'SK Visual Studio helps businesses in Australia get found locally, reach the right suburbs with campaigns and convert website visits into bookings or sales.',
    focus: 'Show where customers can book or buy',
    guidance:
      'List the suburbs you serve and make it clear which services are available online or on site. For shops that ship nationally, separate delivery estimates from local pickup information and show prices in Australian dollars when applicable.',
    // Australian Bureau of Statistics, Significant Urban Areas, June 2025: https://www.id.com.au/insights/articles/top-50-largest-cities-and-towns-in-australia/
    cities: [
      {
        name: 'Melbourne',
        slug: 'melbourne',
        goal: 'help people discover their venue, browse and make a booking',
        focus: 'Give customers enough information to choose a venue',
        guidance:
          'For a venue, publish a readable menu, opening hours and practical access information. Link social posts to the current offer or menu so people can check options before making a booking.',
      },
      {
        name: 'Sydney',
        slug: 'sydney',
        goal: 'reach customers in the suburbs they serve and win more relevant enquiries',
        focus: 'Promote services by suburb',
        guidance:
          'Group your campaigns around the suburbs your team actually covers. Pair each offer with a page that explains the service, the coverage area and how a customer can check availability.',
      },
      {
        name: 'Brisbane',
        slug: 'brisbane',
        goal: 'turn local product promotion into online orders and collection',
        focus: 'Show when an order can be collected',
        guidance:
          'For products that need to be made or packed to order, publish preparation times and the last time to order for same-day pickup. Carry the same cutoff through your ads, product page and confirmation.',
      },
      {
        name: 'Perth',
        slug: 'perth',
        description:
          'SK Visual Studio helps Perth businesses get enquiries through websites, local marketing and AI search optimisation. We work remotely across Australia.',
        goal: 'help customers check coverage and request the right kind of service',
        focus: 'Explain call-out coverage before people book',
        guidance:
          'For trades and repair services, state where a call-out fee applies and how you handle locations outside your regular area. Let people choose the type of repair in the enquiry form so you can direct it to the right person.',
      },
      {
        name: 'Adelaide',
        slug: 'adelaide',
        goal: 'make it easier for customers to compare packages and request a date',
        focus: 'Turn package comparisons into useful enquiries',
        guidance:
          'For a studio or venue, set out what each package includes, any minimum booking and how to check dates. Ask for the date and group size early so the customer gets a reply they can act on.',
      },
      {
        name: 'Gold Coast–Tweed Heads',
        slug: 'gold-coast',
        goal: 'make experience and venue bookings easier to complete',
        focus: 'Tell customers which side of the border to visit',
        guidance:
          'Show the venue’s suburb, state and local start time on the booking page. Include these details in confirmations when an activity has more than one meeting point.',
      },
      {
        name: 'Newcastle–Maitland',
        slug: 'newcastle',
        goal: 'reach nearby customers who need a quote or appointment',
        focus: 'Show which suburb each team covers',
        guidance:
          'List travel coverage by suburb for mobile teams. If a booking can be handled at a workshop instead, show the available drop-off options next to the enquiry form.',
      },
      {
        name: 'Canberra–Queanbeyan',
        slug: 'canberra',
        goal: 'help customers choose the right service across both locations',
        focus: 'Make branch and service details match each booking',
        guidance:
          'Show the location, state or territory and services offered at each branch. Keep those details visible through the booking confirmation so customers can reach the right site.',
      },
      {
        name: 'Sunshine Coast',
        slug: 'sunshine-coast',
        goal: 'turn visitor discovery into enquiries and bookings',
        focus: 'Explain where activities begin',
        guidance:
          'Provide the suburb, meeting point and how far ahead customers should arrive. Give people a way to check changed times or weather arrangements before making the trip.',
      },
      {
        name: 'Central Coast',
        slug: 'central-coast',
        goal: 'capture enquiries from suburbs their crew can serve',
        focus: 'Show where call-outs are available',
        guidance:
          'Publish the suburbs you cover and any charges for longer trips. Ask for the postcode and service type first so customers can quickly see whether a visit is possible.',
      },
      {
        name: 'Wollongong',
        slug: 'wollongong',
        goal: 'help shoppers move from online browsing to local pickup',
        focus: 'Give customers a clear order collection process',
        guidance:
          'Show whether products are stocked or made to order and when customers receive a pickup notice. Add a map link and the collection point to the confirmation.',
      },
      {
        name: 'Geelong',
        slug: 'geelong',
        goal: 'turn website visits into showroom appointments and sales',
        focus: 'Show which items can be viewed in person',
        guidance:
          'Identify display models and showroom hours on relevant product pages. Offer an appointment option for customers who want to compare sizes or finishes before ordering.',
      },
      {
        name: 'Hobart',
        slug: 'hobart',
        goal: 'help visitors find and book dates for local experiences',
        focus: 'Keep seasonal hours and dates accurate',
        guidance:
          'Show current operating dates and any special arrangements outside the main season. Use an access and transport section so visitors can plan before they book.',
      },
      {
        name: 'Townsville',
        slug: 'townsville',
        goal: 'help customers find available repair and call-out services',
        focus: 'Make urgent and routine enquiries easy to distinguish',
        guidance:
          'Put phone and ordinary booking options side by side with their hours. Explain which faults your team can assess remotely before deciding whether a call-out is needed.',
      },
      {
        name: 'Cairns',
        slug: 'cairns',
        goal: 'turn activity research into reservations with clear requirements',
        focus: 'Explain what is included in an activity',
        guidance:
          'State equipment, transfers and any fitness or age requirements beside the booking times. Link campaign posts to the activity that features in the images.',
      },
      {
        name: 'Toowoomba',
        slug: 'toowoomba',
        goal: 'turn supplier searches into project and stock enquiries',
        focus: 'Show what is in stock and what needs ordering',
        guidance:
          'Identify stocked products, typical order steps and local collection options. Give trade customers a way to submit quantities or request a quote for a larger order.',
      },
      {
        name: 'Darwin',
        slug: 'darwin',
        goal: 'give customers current information about when and where to book',
        focus: 'Make operating changes easy to check',
        guidance:
          'Keep opening hours and availability in one up-to-date location. If an outdoor activity changes with conditions, state how customers will receive updates.',
      },
      {
        name: 'Ballarat',
        slug: 'ballarat',
        goal: 'help local customers find their business and book a visit',
        focus: 'Make visits easy to plan',
        guidance:
          'Show the entrance, any stairs or alternative access and whether an appointment is required. Keep those details alongside opening hours on the location page.',
      },
      {
        name: 'Bendigo',
        slug: 'bendigo',
        goal: 'turn product discovery into collection bookings and sales',
        focus: 'Clarify collection windows before checkout',
        guidance:
          'Let customers choose an available pickup window and show whether staff can help with bulky items. Include contact details if customers need to change the time.',
      },
      {
        name: 'Albury–Wodonga',
        slug: 'albury-wodonga',
        goal: 'help customers compare availability on both sides of the border',
        focus: 'Distinguish service coverage in both cities',
        guidance:
          'State which products or services are available in each city and whether collection or a site visit is possible. Keep the correct address on ads and order confirmations.',
      },
    ],
  },
  {
    name: 'Pakistan',
    slug: 'pakistan',
    locale: 'en-PK',
    description:
      'SK Visual Studio helps businesses in Pakistan build trust online and turn interest from search and social media into WhatsApp enquiries, appointments and orders.',
    focus: 'Make it easy to order or enquire from a phone',
    guidance:
      'Show customers the current price, where orders can be delivered and how they can pay. If customers order through WhatsApp, give them a product name or reference they can share without describing the item again.',
    // Pakistan Bureau of Statistics, 2023 Census, Figure 3.8: https://www.pbs.gov.pk/wp-content/uploads/2020/07/National-Census-Report-2023.pdf
    cities: [
      {
        name: 'Karachi',
        slug: 'karachi',
        goal: 'turn local product searches into orders and WhatsApp enquiries',
        focus: 'Explain delivery by area before customers order',
        guidance:
          'For a shop taking orders by phone or WhatsApp, make delivery areas, fees and order cutoffs easy to check. Give each product a short name or code so customers and staff can confirm the correct item quickly.',
      },
      {
        name: 'Lahore',
        slug: 'lahore',
        goal: 'help customers discover local businesses and book appointments from their phone',
        focus: 'Help customers go from a style preview to a booking',
        guidance:
          'For a salon, pair short styling videos with a service page that shows the treatment, starting price and booking options. Use clear photos of the finished look and get permission before publishing client images.',
      },
      {
        name: 'Faisalabad',
        slug: 'faisalabad',
        goal: 'turn product discovery into catalogue requests and trade enquiries',
        focus: 'Give trade buyers a useful starting point',
        guidance:
          'For a supplier, group your catalogue by product type and show what information you need for pricing, such as quantities, specifications or a required delivery date. Give buyers a way to request samples if available.',
      },
      {
        name: 'Rawalpindi',
        slug: 'rawalpindi',
        goal: 'help customers find their workshop, shop or service team',
        focus: 'Make the route to your business easy to follow',
        guidance:
          'Pair a map link with the street name, a useful landmark and access instructions. For a repair shop, list the brands or equipment you service and let customers check before bringing an item in.',
      },
      {
        name: 'Gujranwala',
        slug: 'gujranwala',
        goal: 'turn product searches into useful wholesale enquiries',
        focus: 'Show buyers the product details that matter',
        guidance:
          'Give catalogue items a reference, size options and minimum order information. Include a WhatsApp or form enquiry that tells customers which details to send for a quotation.',
      },
      {
        name: 'Multan',
        slug: 'multan',
        goal: 'help local shoppers compare products and request an order',
        focus: 'Show prices, sizes and pickup options together',
        guidance:
          'Publish product options and any differences in prices or lead times. Make clear whether a customer can collect in store or needs to arrange delivery.',
      },
      {
        name: 'Hyderabad, Sindh',
        slug: 'hyderabad',
        goal: 'help nearby customers find their address and contact them',
        focus: 'Use a clear local address in search and order pages',
        guidance:
          'Include the locality and a useful landmark with your map link. Keep delivery details and the WhatsApp number consistent so shoppers can verify they found the right business.',
      },
      {
        name: 'Peshawar',
        slug: 'peshawar',
        goal: 'turn service discovery into messages and appointment requests',
        focus: 'Explain what customers should send first',
        guidance:
          'Put the information needed for a useful reply next to the WhatsApp link. For an appointment, ask for the service and preferred day, then explain how the time is confirmed.',
      },
      {
        name: 'Quetta',
        slug: 'quetta',
        goal: 'help customers check service coverage and order availability',
        focus: 'Distinguish collection from delivery',
        guidance:
          'Show when visitors can collect items and which areas qualify for delivery. Give customers a way to check current stock before they arrange travel or pay.',
      },
      {
        name: 'Islamabad',
        slug: 'islamabad',
        goal: 'turn service searches into consultation requests and appointments',
        focus: 'Answer location and appointment questions upfront',
        guidance:
          'If customers visit your office, show the sector, building entrance and hours for appointments. Explain which services can start online and give customers an enquiry option for questions before they travel.',
      },
      {
        name: 'Sargodha',
        slug: 'sargodha',
        goal: 'bring in enquiries for seasonal products and services',
        focus: 'Keep seasonal listings current',
        guidance:
          'Update availability as products or dates change. Give customers the product grade, packing size or service window they can quote in a message to avoid another round of questions.',
      },
      {
        name: 'Sialkot',
        slug: 'sialkot',
        goal: 'help suppliers turn catalogue visits into trade enquiries',
        focus: 'Give buyers the details they need for a trade quote',
        guidance:
          'List materials, available customisation and minimum order quantities. Give buyers a way to state their intended use and ask for a sample before they place a larger order.',
      },
      {
        name: 'Bahawalpur',
        slug: 'bahawalpur',
        goal: 'turn service searches into visits and confirmed bookings',
        focus: 'Tell customers how to find the right branch',
        guidance:
          'Include a nearby landmark, opening hours and the exact entrance where useful. Confirm the branch name and appointment time in the booking message.',
      },
      {
        name: 'Jhang',
        slug: 'jhang',
        goal: 'help customers find local shops and confirm product availability',
        focus: 'Let customers check stock from their phone',
        guidance:
          'Give products a clear reference and explain how to confirm stock on WhatsApp. Set expectations about pickup times and how long a reservation is held.',
      },
      {
        name: 'Sheikhupura',
        slug: 'sheikhupura',
        goal: 'connect supplier searches with useful project enquiries',
        focus: 'Ask for quantity and delivery details early',
        guidance:
          'Show product specifications and ask customers for quantities and a delivery location when they enquire. This gives the sales team enough context to provide a relevant quote.',
      },
      {
        name: 'Gujrat',
        slug: 'gujrat',
        goal: 'make it easier for customers to compare and order products',
        focus: 'Show sizes and finish options clearly',
        guidance:
          'Put dimensions, available finishes and estimated lead times alongside product photos. Let customers send the item reference when they want a sample or quote.',
      },
      {
        name: 'Sukkur',
        slug: 'sukkur',
        goal: 'help shoppers confirm delivery or arrange local collection',
        focus: 'Set clear pickup and dispatch times',
        guidance:
          'Tell shoppers when orders are packed and which areas take longer to reach. Confirm the current dispatch estimate before asking customers to pay.',
      },
      {
        name: 'Larkana',
        slug: 'larkana',
        goal: 'make local services easier to find and book',
        focus: 'Keep walk-in and appointment hours distinct',
        guidance:
          'Tell customers when walk-ins are accepted and when an appointment is needed. Show prices for standard services where possible and say what affects any estimate.',
      },
      {
        name: 'Sahiwal',
        slug: 'sahiwal',
        goal: 'help customers choose the right supplies and contact the seller',
        focus: 'Give shoppers an easy way to compare options',
        guidance:
          'Show products by use and include the quantity per pack. Offer a contact option for shoppers who want to compare two items or confirm whether they can collect them.',
      },
      {
        name: 'Okara',
        slug: 'okara',
        goal: 'turn nearby searches into WhatsApp enquiries and confirmed orders',
        focus: 'Use order references to avoid confusion',
        guidance:
          'Include the product reference, size and current price on each listing. Ask customers to share the reference and delivery area so staff can confirm availability and cost in one reply.',
      },
    ],
  },
];
export const defaultMarket = locations[0];

export function locationHref(slug: string) {
  return slug === defaultMarket.slug ? servicesHref : `${servicesHref}${slug}/`;
}

export const marketAlternates = [
  ...locations.map(({ locale, slug }) => ({ locale, href: locationHref(slug) })),
  { locale: 'x-default', href: servicesHref },
];
