import type { Region } from './location';

// Five largest places in each state, based on July 2025 estimates for incorporated places.
// https://www.census.gov/data/tables/time-series/demo/popest/2020s-total-cities-and-towns.html
// Hawaii uses the 2020 Census counts for census-designated places.
// https://files.hawaii.gov/dbedt/economic/databook/db2024/section01.pdf
// City slugs refer to existing Services routes and are explicit to distinguish places with the same name.
export const usStates: readonly Region[] = [
  {
    name: 'Alabama',
    slug: 'alabama',
    goal: 'earn stronger inquiries from the communities they cover',
    focus: 'Use county coverage to qualify local inquiries',
    guidance:
      'For on-site services, list the counties you regularly cover and any travel charges. Ask for the customer’s ZIP code before they spend time describing the job.',
    cities: [
      { name: 'Huntsville' },
      { name: 'Mobile' },
      { name: 'Birmingham' },
      { name: 'Montgomery' },
      { name: 'Tuscaloosa' },
    ],
  },
  {
    name: 'Alaska',
    slug: 'alaska',
    goal: 'help customers confirm service coverage and order availability',
    focus: 'Explain where and when you can deliver',
    guidance:
      'Separate local pickup from delivery to other communities. State how customers should check shipping windows and costs before ordering, especially when schedules depend on weather or seasonal access.',
    cities: [
      { name: 'Anchorage' },
      { name: 'Juneau' },
      { name: 'Fairbanks' },
      { name: 'Wasilla' },
      { name: 'Sitka' },
    ],
  },
  {
    name: 'Arizona',
    slug: 'arizona',
    goal: 'turn seasonal demand into appointments their teams can complete',
    focus: 'Make service windows clear during hot weather',
    guidance:
      'If crews work different hours during hotter months, show available appointment windows on each offer. Tell customers what happens if a job needs to move to another time.',
    cities: [
      { name: 'Phoenix', slug: 'phoenix' },
      { name: 'Tucson' },
      { name: 'Mesa' },
      { name: 'Gilbert' },
      { name: 'Chandler' },
    ],
  },
  {
    name: 'Arkansas',
    slug: 'arkansas',
    goal: 'connect product discovery with store visits and local orders',
    focus: 'Show shoppers which locations carry a product',
    guidance:
      'If stock varies by branch, associate each item with the right pickup location. Confirm the address and time before asking a customer to travel.',
    cities: [
      { name: 'Little Rock' },
      { name: 'Fayetteville' },
      { name: 'Fort Smith' },
      { name: 'Springdale' },
      { name: 'Jonesboro' },
    ],
  },
  {
    name: 'California',
    slug: 'california',
    goal: 'reach customers in the cities they serve and track the inquiries each campaign generates',
    focus: 'Build campaigns around the California cities you serve',
    guidance:
      'Group ads by actual service area. If your business covers more than one region, give visitors the right branch, local inventory or booking calendar from the first click. Compare confirmed inquiries by city before moving budget between campaigns.',
    cities: [
      { name: 'Los Angeles', slug: 'los-angeles' },
      { name: 'San Diego', slug: 'san-diego' },
      { name: 'San Jose', slug: 'san-jose' },
      { name: 'San Francisco', slug: 'san-francisco' },
      { name: 'Fresno' },
    ],
  },
  {
    name: 'Colorado',
    slug: 'colorado',
    goal: 'turn activity and service searches into bookings customers can plan for',
    focus: 'Explain seasonal availability before customers book',
    guidance:
      'For gear rentals, classes or outdoor activities, publish the date range and what equipment is included. Put any weather changes and meeting-point instructions beside the reservation options.',
    cities: [
      { name: 'Denver', slug: 'denver' },
      { name: 'Colorado Springs' },
      { name: 'Aurora' },
      { name: 'Fort Collins' },
      { name: 'Lakewood' },
    ],
  },
  {
    name: 'Connecticut',
    slug: 'connecticut',
    goal: 'turn local business searches into store visits and consultations',
    focus: 'Help customers pick the right branch',
    guidance:
      'If shops or offices share a brand across several towns, give each branch a different address, parking details and appointment availability. Link campaigns to the branch they advertise.',
    cities: [
      { name: 'Bridgeport' },
      { name: 'Stamford' },
      { name: 'New Haven' },
      { name: 'Hartford' },
      { name: 'Waterbury' },
    ],
  },
  {
    name: 'Delaware',
    slug: 'delaware',
    goal: 'promote offers customers can use at a specific store or venue',
    focus: 'Show which locations honor an offer',
    guidance:
      'For a multi-location promotion, state participating stores and the last valid date. Carry those terms through from the ad to the page the customer sees before traveling.',
    cities: [
      { name: 'Wilmington' },
      { name: 'Dover' },
      { name: 'Newark' },
      { name: 'Middletown' },
      { name: 'Milford' },
    ],
  },
  {
    name: 'Florida',
    slug: 'florida',
    goal: 'turn local searches and seasonal campaigns into appointments, reservations and sales',
    focus: 'Match Florida campaigns to local availability',
    guidance:
      'Show where services are available as demand or hours change during the year. For seasonal offers, link to a page with current dates, service coverage, and cancellation terms so customers can choose an available option.',
    cities: [
      { name: 'Jacksonville', slug: 'jacksonville' },
      { name: 'Miami', slug: 'miami' },
      { name: 'Tampa' },
      { name: 'Orlando' },
      { name: 'Port St. Lucie' },
    ],
  },
  {
    name: 'Georgia',
    slug: 'georgia',
    goal: 'receive inquiries from buyers who can use their services',
    focus: 'Tie each campaign to the area your team actually serves',
    guidance:
      'If your team quotes work in several cities, track which inquiries are accepted by location. Adjust coverage or ad spend from actual job data so customers see offers relevant to them.',
    cities: [
      { name: 'Atlanta' },
      { name: 'Columbus' },
      { name: 'Augusta' },
      { name: 'Macon' },
      { name: 'Savannah' },
    ],
  },
  {
    name: 'Hawaii',
    slug: 'hawaii',
    goal: 'help customers check island-specific availability and make bookings',
    focus: 'Give customers the correct island and meeting point',
    guidance:
      'For tours or local pickup, show the island, address and arrival instructions next to availability. If you ship goods between islands, describe delivery costs and timing before checkout.',
    cities: [
      { name: 'Honolulu' },
      { name: 'East Honolulu' },
      { name: 'Pearl City' },
      { name: 'Hilo' },
      { name: 'Waipahu' },
    ],
  },
  {
    name: 'Idaho',
    slug: 'idaho',
    goal: 'turn searches for products and services into calls, orders and appointments',
    focus: 'Set out pickup and rural-delivery options',
    guidance:
      'Put collection hours and delivery zones beside the price or quote form. If delivery outside your regular area needs a separate estimate, tell customers what to send for that estimate.',
    cities: [
      { name: 'Boise' },
      { name: 'Meridian' },
      { name: 'Nampa' },
      { name: 'Caldwell' },
      { name: 'Idaho Falls' },
    ],
  },
  {
    name: 'Illinois',
    slug: 'illinois',
    goal: 'direct customers to the right branch or booking calendar',
    focus: 'Use separate location pages where hours or services differ',
    guidance:
      'When a promotion is available in Chicago and other cities, list participating branches and send each campaign to its own booking page. Repeat the chosen address in the confirmation.',
    cities: [
      { name: 'Chicago', slug: 'chicago' },
      { name: 'Aurora' },
      { name: 'Naperville' },
      { name: 'Joliet' },
      { name: 'Rockford' },
    ],
  },
  {
    name: 'Indiana',
    slug: 'indiana',
    goal: 'help new customers understand what to bring to service appointments',
    focus: 'Make the first service visit easier to plan',
    guidance:
      'Give customers the duration, entrance and any photos or documents they need before arriving. Offer separate booking choices for a quote and for work you can schedule immediately.',
    cities: [
      { name: 'Indianapolis', slug: 'indianapolis' },
      { name: 'Fort Wayne' },
      { name: 'Evansville' },
      { name: 'Carmel' },
      { name: 'Fishers' },
    ],
  },
  {
    name: 'Iowa',
    slug: 'iowa',
    goal: 'make seasonal catalogues easier to browse and order from',
    focus: 'Keep seasonal offers attached to current stock',
    guidance:
      'When products sell by the season, show the expected availability and the order cutoff. Keep earlier promotional links useful by pointing them to the latest product information.',
    cities: [
      { name: 'Des Moines' },
      { name: 'Cedar Rapids' },
      { name: 'Davenport' },
      { name: 'Sioux City' },
      { name: 'Ankeny' },
    ],
  },
  {
    name: 'Kansas',
    slug: 'kansas',
    goal: 'help their prospects compare offers and ask for useful quotes',
    focus: 'Collect the information needed for a first estimate',
    guidance:
      'Let customers specify their city, project size and timing. Ask for optional photos when measurements or visible conditions would change the estimate.',
    cities: [
      { name: 'Wichita' },
      { name: 'Overland Park' },
      { name: 'Kansas City' },
      { name: 'Olathe' },
      { name: 'Topeka' },
    ],
  },
  {
    name: 'Kentucky',
    slug: 'kentucky',
    goal: 'turn interest in classes, visits and services into reservations',
    focus: 'Give customers a useful preview of what they can book',
    guidance:
      'Show class sizes, session length and any supplies that are included. If a session is full, keep its page available and present upcoming dates or a waitlist.',
    cities: [
      { name: 'Louisville' },
      { name: 'Lexington' },
      { name: 'Bowling Green' },
      { name: 'Owensboro' },
      { name: 'Covington' },
    ],
  },
  {
    name: 'Louisiana',
    slug: 'louisiana',
    goal: 'give customers up-to-date hours, booking details and collection options',
    focus: 'Make schedule changes easy for customers to find',
    guidance:
      'Keep one current page for opening hours and special closures. When an event or appointment moves, update that page and send the new time or address to people who booked.',
    cities: [
      { name: 'New Orleans' },
      { name: 'Baton Rouge' },
      { name: 'Shreveport' },
      { name: 'Lafayette' },
      { name: 'Lake Charles' },
    ],
  },
  {
    name: 'Maine',
    slug: 'maine',
    goal: 'turn searches for shops and activities into visits and orders',
    focus: 'Publish current hours and collection dates',
    guidance:
      'If hours or collection options change seasonally, publish the current dates beside the product or booking link. State how customers can confirm a visit outside normal hours.',
    cities: [
      { name: 'Portland' },
      { name: 'Lewiston' },
      { name: 'Bangor' },
      { name: 'South Portland' },
      { name: 'Auburn' },
    ],
  },
  {
    name: 'Maryland',
    slug: 'maryland',
    goal: 'help customers check where they can receive a service',
    focus: 'Explain location eligibility before the booking form',
    guidance:
      'For teams that travel, let people check if their ZIP code is covered and tell them how to request an estimate for a different area. Show how far in advance visits can be scheduled.',
    cities: [
      { name: 'Baltimore' },
      { name: 'Frederick' },
      { name: 'Gaithersburg' },
      { name: 'Rockville' },
      { name: 'Bowie' },
    ],
  },
  {
    name: 'Massachusetts',
    slug: 'massachusetts',
    goal: 'turn service research into informed consultation requests',
    focus: 'Tell prospects how to choose a consultation',
    guidance:
      'Describe who the service fits, whether the consultation can be online and what questions it can answer. Share any information needed for the first call beside the booking link.',
    cities: [
      { name: 'Boston' },
      { name: 'Worcester' },
      { name: 'Springfield' },
      { name: 'Cambridge' },
      { name: 'Lowell' },
    ],
  },
  {
    name: 'Michigan',
    slug: 'michigan',
    goal: 'help customers choose repair services or product pickup',
    focus: 'List model compatibility before customers make a trip',
    guidance:
      'For repair or parts businesses, show which equipment you accept. Let customers send a model number in advance and explain what happens if a part must be ordered.',
    cities: [
      { name: 'Detroit' },
      { name: 'Grand Rapids' },
      { name: 'Warren' },
      { name: 'Sterling Heights' },
      { name: 'Ann Arbor' },
    ],
  },
  {
    name: 'Minnesota',
    slug: 'minnesota',
    goal: 'turn seasonal promotions into relevant store visits and bookings',
    focus: 'Make cold-weather policies easy to find',
    guidance:
      'If your service depends on travel or outdoor conditions, show how you handle delays and rescheduling. Tell customers where to see current hours before they set out.',
    cities: [
      { name: 'Minneapolis' },
      { name: 'St. Paul' },
      { name: 'Rochester' },
      { name: 'Bloomington' },
      { name: 'Duluth' },
    ],
  },
  {
    name: 'Mississippi',
    slug: 'mississippi',
    goal: 'help shoppers check local inventory and reserve their orders',
    focus: 'Explain the steps for reserving stock',
    guidance:
      'State when a reservation is confirmed and how long the shop will hold it. Keep the correct pickup location in the confirmation when you operate multiple stores.',
    cities: [
      { name: 'Jackson' },
      { name: 'Gulfport' },
      { name: 'Southaven' },
      { name: 'Hattiesburg' },
      { name: 'Biloxi' },
    ],
  },
  {
    name: 'Missouri',
    slug: 'missouri',
    goal: 'reach customers in the right city across neighboring markets',
    focus: 'Disambiguate branches in ads and booking confirmations',
    guidance:
      'For a business with locations on both sides of the Kansas City area, include the city and state with each address. Make sure offers and appointment links resolve to the intended branch.',
    cities: [
      { name: 'Kansas City' },
      { name: 'St. Louis' },
      { name: 'Springfield' },
      { name: 'Columbia' },
      { name: 'Independence' },
    ],
  },
  {
    name: 'Montana',
    slug: 'montana',
    goal: 'help customers verify coverage and turnaround before submitting a request',
    focus: 'Set expectations for long-distance service visits',
    guidance:
      'Explain which areas you visit regularly and whether outlying jobs are scheduled on designated days. Collect a postcode or address so your team can check travel time early.',
    cities: [
      { name: 'Billings' },
      { name: 'Missoula' },
      { name: 'Great Falls' },
      { name: 'Bozeman' },
      { name: 'Butte' },
    ],
  },
  {
    name: 'Nebraska',
    slug: 'nebraska',
    goal: 'turn project research into useful supplier and trade inquiries',
    focus: 'Show order quantities and lead times',
    guidance:
      'List typical quantities, available sizes and preparation time for trade orders. Offer a place to send specifications when customers need a custom quote.',
    cities: [
      { name: 'Omaha' },
      { name: 'Lincoln' },
      { name: 'Bellevue' },
      { name: 'Grand Island' },
      { name: 'Kearney' },
    ],
  },
  {
    name: 'Nevada',
    slug: 'nevada',
    goal: 'help customers compare venue options and book the right location',
    focus: 'Make reservation terms visible before checkout',
    guidance:
      'For a venue or experience, publish the address, total cost, time limits and rescheduling terms. Use a destination page specific to the offer shown in the ad.',
    cities: [
      { name: 'Las Vegas' },
      { name: 'Henderson' },
      { name: 'North Las Vegas' },
      { name: 'Reno' },
      { name: 'Sparks' },
    ],
  },
  {
    name: 'New Hampshire',
    slug: 'new-hampshire',
    goal: 'help customers find showroom hours, availability and consultation options',
    focus: 'Make online product research useful before a showroom visit',
    guidance:
      'Indicate which models can be viewed in person, when staff are available and whether a consultation is needed. Include the showroom entrance and pickup details.',
    cities: [
      { name: 'Manchester' },
      { name: 'Nashua' },
      { name: 'Concord' },
      { name: 'Dover' },
      { name: 'Rochester' },
    ],
  },
  {
    name: 'New Jersey',
    slug: 'new-jersey',
    goal: 'guide local customers to the appropriate office or pickup location',
    focus: 'Keep city and branch details consistent across campaigns',
    guidance:
      'If nearby branches offer different hours or stock, show those differences on the location pages. Send paid traffic to the listed branch so visitors can plan their pickup.',
    cities: [
      { name: 'Newark' },
      { name: 'Jersey City' },
      { name: 'Paterson' },
      { name: 'Elizabeth' },
      { name: 'Trenton' },
    ],
  },
  {
    name: 'New Mexico',
    slug: 'new-mexico',
    goal: 'help customers understand how an on-site or remote appointment works',
    focus: 'Offer clear next steps for distant customers',
    guidance:
      'Explain which work can start with photos or a video consultation, and when an on-site visit is required. Ask for the town and preferred contact method on quote forms.',
    cities: [
      { name: 'Albuquerque' },
      { name: 'Las Cruces' },
      { name: 'Rio Rancho' },
      { name: 'Santa Fe' },
      { name: 'Roswell' },
    ],
  },
  {
    name: 'New York State',
    slug: 'new-york-state',
    goal: 'reach the right customers across distinct local markets',
    focus: 'Segment city and statewide marketing by service coverage',
    guidance:
      'If you serve several regions, group offers by city and send customers to the location or coverage information relevant to them. Report inquiries and confirmed bookings by region.',
    cities: [
      { name: 'New York', slug: 'new-york' },
      { name: 'Buffalo' },
      { name: 'Yonkers' },
      { name: 'Rochester' },
      { name: 'Syracuse' },
    ],
  },
  {
    name: 'North Carolina',
    slug: 'north-carolina',
    goal: 'make local products and services easier to book or buy',
    focus: 'Separate store collection from service appointment availability',
    guidance:
      'Show stock and pickup times for products and a separate calendar for on-site work. If a promotion spans different branches, state where the offer can be redeemed.',
    cities: [
      { name: 'Charlotte', slug: 'charlotte' },
      { name: 'Raleigh' },
      { name: 'Greensboro' },
      { name: 'Durham' },
      { name: 'Winston-Salem' },
    ],
  },
  {
    name: 'North Dakota',
    slug: 'north-dakota',
    goal: 'help customers compare local suppliers and arrange a quote',
    focus: 'Make delivery and collection times clear for larger orders',
    guidance:
      'If bulk orders need preparation or a special vehicle, give customers a way to share the quantity and destination before paying. Show standard pickup arrangements on the same page.',
    cities: [
      { name: 'Fargo' },
      { name: 'Bismarck' },
      { name: 'Grand Forks' },
      { name: 'Minot' },
      { name: 'West Fargo' },
    ],
  },
  {
    name: 'Ohio',
    slug: 'ohio',
    goal: 'turn searches for repairs and appointments into useful service requests',
    focus: 'Help customers choose between drop-off and a service visit',
    guidance:
      'Explain which jobs can be assessed at your premises and which require an on-site visit. Show hours and offer an estimate form that captures the details your team needs.',
    cities: [
      { name: 'Columbus', slug: 'columbus' },
      { name: 'Cleveland' },
      { name: 'Cincinnati' },
      { name: 'Toledo' },
      { name: 'Akron' },
    ],
  },
  {
    name: 'Oklahoma',
    slug: 'oklahoma',
    goal: 'help customers check service timing and ask for estimates',
    focus: 'Show what affects the timing of a call-out',
    guidance:
      'Make routine and urgent contact options easy to distinguish. Tell customers if extreme weather can delay a visit and how they will hear about any schedule change.',
    cities: [
      { name: 'Oklahoma City', slug: 'oklahoma-city' },
      { name: 'Tulsa' },
      { name: 'Norman' },
      { name: 'Broken Arrow' },
      { name: 'Edmond' },
    ],
  },
  {
    name: 'Oregon',
    slug: 'oregon',
    goal: 'turn local product research into collection and delivery orders',
    focus: 'Let shoppers verify local stock before traveling',
    guidance:
      'Show which items are available at each pickup point and the time they will be held. Use a direct product link in social posts that feature an item.',
    cities: [
      { name: 'Portland' },
      { name: 'Salem' },
      { name: 'Eugene' },
      { name: 'Gresham' },
      { name: 'Hillsboro' },
    ],
  },
  {
    name: 'Pennsylvania',
    slug: 'pennsylvania',
    goal: 'help customers find the right location and compare available services',
    focus: 'Make your location pages useful for multi-city campaigns',
    guidance:
      'Show each branch’s opening hours and a clear list of services available there. Give visitors a route to the next branch when their preferred service is offered elsewhere.',
    cities: [
      { name: 'Philadelphia', slug: 'philadelphia' },
      { name: 'Pittsburgh' },
      { name: 'Allentown' },
      { name: 'Reading' },
      { name: 'Erie' },
    ],
  },
  {
    name: 'Rhode Island',
    slug: 'rhode-island',
    goal: 'turn service searches into enquiries customers can complete from their phone',
    focus: 'Keep hours and call-out terms near the main action',
    guidance:
      'Give service areas and any minimum visit fee beside your call or booking options. Explain how to get an estimate when the work needs to be assessed first.',
    cities: [
      { name: 'Providence' },
      { name: 'Cranston' },
      { name: 'Warwick' },
      { name: 'Pawtucket' },
      { name: 'East Providence' },
    ],
  },
  {
    name: 'South Carolina',
    slug: 'south-carolina',
    goal: 'help local and visiting customers compare dates and book online',
    focus: 'Answer arrival questions beside the reservation',
    guidance:
      'Show the meeting point, age or access requirements and estimated duration. If reservations fill up, use the same page to suggest the next available time.',
    cities: [
      { name: 'Charleston' },
      { name: 'Columbia' },
      { name: 'North Charleston' },
      { name: 'Mount Pleasant' },
      { name: 'Rock Hill' },
    ],
  },
  {
    name: 'South Dakota',
    slug: 'south-dakota',
    goal: 'help buyers find local stock and request delivery quotes',
    focus: 'Use one consistent source for stock and dispatch information',
    guidance:
      'Tell customers what is on hand and what needs to be ordered before making a purchase. Provide a clear way to request a dispatch quote for a larger order.',
    cities: [
      { name: 'Sioux Falls' },
      { name: 'Rapid City' },
      { name: 'Aberdeen' },
      { name: 'Brookings' },
      { name: 'Watertown' },
    ],
  },
  {
    name: 'Tennessee',
    slug: 'tennessee',
    goal: 'connect event and venue promotion with ticket sales and bookings',
    focus: 'Send event visitors to the date promoted in the campaign',
    guidance:
      'Show doors, start times, seating and venue information together. If a date changes or sells out, keep the link useful with revised details or an alternate date.',
    cities: [
      { name: 'Nashville', slug: 'nashville' },
      { name: 'Memphis' },
      { name: 'Knoxville' },
      { name: 'Chattanooga' },
      { name: 'Clarksville' },
    ],
  },
  {
    name: 'Texas',
    slug: 'texas',
    goal: 'reach customers across several metros without losing track of qualified inquiries',
    focus: 'Measure campaigns by the metro they serve',
    guidance:
      'Group ads around each branch or crew’s coverage area. Track whether inquiries turn into jobs in that metro before using the results to adjust budgets.',
    cities: [
      { name: 'Houston', slug: 'houston' },
      { name: 'San Antonio', slug: 'san-antonio' },
      { name: 'Dallas', slug: 'dallas' },
      { name: 'Fort Worth', slug: 'fort-worth' },
      { name: 'Austin', slug: 'austin' },
    ],
  },
  {
    name: 'Utah',
    slug: 'utah',
    goal: 'help customers compare services and book the right appointment',
    focus: 'Give each service a clear booking option',
    guidance:
      'Put the estimated time, requirements and available locations next to the appointment link. If an offering is seasonal, say when bookings open again.',
    cities: [
      { name: 'Salt Lake City' },
      { name: 'West Valley City' },
      { name: 'West Jordan' },
      { name: 'Provo' },
      { name: 'St. George' },
    ],
  },
  {
    name: 'Vermont',
    slug: 'vermont',
    goal: 'guide customers from local discovery to a store visit or order',
    focus: 'Explain where and when customers can collect products',
    guidance:
      'Publish pickup windows for each store or market location. If stock depends on the season or production schedule, tell shoppers how far ahead to place an order.',
    cities: [
      { name: 'Burlington' },
      { name: 'South Burlington' },
      { name: 'Rutland' },
      { name: 'Essex Junction' },
      { name: 'Winooski' },
    ],
  },
  {
    name: 'Virginia',
    slug: 'virginia',
    goal: 'turn city searches into consultations, store visits or orders',
    focus: 'Make it easy to find the correct office or shop',
    guidance:
      'Include the city in address and booking confirmations when you serve several nearby markets. If services differ between branches, state which team handles the enquiry.',
    cities: [
      { name: 'Virginia Beach' },
      { name: 'Chesapeake' },
      { name: 'Richmond' },
      { name: 'Norfolk' },
      { name: 'Newport News' },
    ],
  },
  {
    name: 'Washington',
    slug: 'washington',
    goal: 'help customers check local pickup, delivery or booking availability',
    focus: 'Pair each offer with the location it applies to',
    guidance:
      'Show where an item can be collected or where a service is delivered before customers book. Keep the same city and timing visible in the ad, landing page and confirmation.',
    cities: [
      { name: 'Seattle', slug: 'seattle' },
      { name: 'Spokane' },
      { name: 'Tacoma' },
      { name: 'Vancouver' },
      { name: 'Bellevue' },
    ],
  },
  {
    name: 'West Virginia',
    slug: 'west-virginia',
    goal: 'turn local service searches into calls and useful quote requests',
    focus: 'Tell customers how to verify travel coverage',
    guidance:
      'List the towns you can visit and let customers give a street or ZIP code for addresses outside those towns. Explain when your team can offer a phone estimate instead.',
    cities: [
      { name: 'Charleston' },
      { name: 'Huntington' },
      { name: 'Morgantown' },
      { name: 'Parkersburg' },
      { name: 'Wheeling' },
    ],
  },
  {
    name: 'Wisconsin',
    slug: 'wisconsin',
    goal: 'help customers find local inventory and plan their first visit',
    focus: 'Tell customers which location has the product or service',
    guidance:
      'Show stock or appointment options by branch. If customers need to order ahead or make an appointment for a demonstration, make that next step visible beside the location.',
    cities: [
      { name: 'Milwaukee' },
      { name: 'Madison' },
      { name: 'Green Bay' },
      { name: 'Kenosha' },
      { name: 'Racine' },
    ],
  },
  {
    name: 'Wyoming',
    slug: 'wyoming',
    goal: 'help customers check coverage and arrange orders or service appointments',
    focus: 'Explain how customers can book beyond the main towns',
    guidance:
      'Publish your regular service routes and the information needed for longer-distance work. If customers can avoid a trip by sending photos or plans first, explain how.',
    cities: [
      { name: 'Cheyenne' },
      { name: 'Casper' },
      { name: 'Gillette' },
      { name: 'Laramie' },
      { name: 'Rock Springs' },
    ],
  },
];
