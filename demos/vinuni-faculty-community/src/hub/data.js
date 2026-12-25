/* Faculty Hub demo data. Every person, place, phone number and tip is fictional.
   Dates are offsets in days from the day the demo is opened. */

const CATS = [
  { id: 'health', name: 'Healthcare', color: '#2E7D6B', icon: 'heart' },
  { id: 'housing', name: 'Housing and neighbourhoods', short: 'Housing', color: '#7B4FB8', icon: 'home' },
  { id: 'schools', name: 'Schools and childcare', short: 'Schools', color: '#D9822B', icon: 'book' },
  { id: 'shops', name: 'Groceries, shops and services', short: 'Shops & services', color: '#2F6FD6', icon: 'tag' },
  { id: 'food', name: 'Restaurants and cafés', short: 'Food', color: '#C7372F', icon: 'coffee' },
  { id: 'sports', name: 'Sports, hobbies and classes', short: 'Sports', color: '#1F9AA8', icon: 'activity' },
  { id: 'trips', name: 'Trips', color: '#8A6A1F', icon: 'plane' },
  { id: 'transport', name: 'Getting around', color: '#555E6E', icon: 'car' },
];

// x, y: position on the schematic map, in % of its width and height.
const PLACES = [
  { id: 'p1', cat: 'health', type: 'Dentist', name: 'Smile Dental Clinic', area: 'Ocean Park', addr: 'S1.05 shophouse, Ocean Park', price: 2, min: 8, recs: 7, hours: 'Mon–Sat 08:00–20:00', x: 72, y: 66, checked: -10,
    tips: [['Ask for the English-speaking dentist on weekday mornings. Cleaning is about 500k.', 'CBM faculty member'], ['Book on Zalo the day before. They give invoices for insurance claims.', 'CECS faculty member']] },
  { id: 'p2', cat: 'health', type: 'Hospital', name: 'Riverside International Hospital', area: 'Long Biên', addr: 'Nguyễn Văn Cừ, Long Biên', price: 3, min: 24, recs: 9, hours: 'Open 24 hours', x: 36, y: 34, checked: -40,
    tips: [['International desk on the ground floor; bring your passport and insurance card.', 'CHS faculty member']] },
  { id: 'p3', cat: 'health', type: 'Clinic', name: 'Ocean Park Family Clinic', area: 'Ocean Park', addr: 'R2 tower podium, Ocean Park', price: 1, min: 6, recs: 3, hours: 'Daily 07:30–21:00', x: 78, y: 74, checked: -60,
    tips: [['Good for children’s check-ups and vaccinations. Walk-ins are fine before 10:00.', 'CAS faculty member']] },
  { id: 'p4', cat: 'health', type: 'Pharmacy', name: 'Green Cross Pharmacy S2.01', area: 'Ocean Park', addr: 'S2.01 ground floor, Ocean Park', price: 1, min: 5, recs: 3, hours: 'Daily 07:00–22:00', x: 75, y: 60, checked: -20, tips: [] },
  { id: 'p5', cat: 'housing', type: 'Apartment buildings', name: 'Ruby zone, Ocean Park', area: 'Ocean Park', addr: 'Ruby R1–R4, Ocean Park', price: 2, min: 7, recs: 6, hours: '', x: 81, y: 69, checked: -30,
    tips: [['Quiet, close to the lake and the bus to campus. Ask the agent about the furniture list in writing.', 'CECS faculty member']] },
  { id: 'p6', cat: 'housing', type: 'Neighbourhood', name: 'Long Biên riverside', area: 'Long Biên', addr: 'Ngọc Thụy, Long Biên', price: 2, min: 26, recs: 4, hours: '', x: 26, y: 22, checked: -90,
    tips: [['Houses with gardens and a slower pace; 25 minutes to campus by car outside rush hour.', 'CAS faculty member']] },
  { id: 'p7', cat: 'schools', type: 'International kindergarten', name: 'Little Lotus Kindergarten', area: 'Ocean Park', addr: 'Sapphire S3, Ocean Park', price: 3, min: 9, recs: 5, hours: 'Mon–Fri 07:30–17:30', x: 69, y: 75, checked: -15,
    tips: [['English and Vietnamese every day. Visit on a Tuesday to see the outdoor classes.', 'CHS faculty member']] },
  { id: 'p8', cat: 'schools', type: 'Bilingual school', name: 'Northbridge Bilingual School', area: 'Gia Lâm (other)', addr: 'Trâu Quỳ, Gia Lâm', price: 4, min: 14, recs: 4, hours: 'Mon–Fri 07:15–16:30', x: 60, y: 82, checked: -200,
    tips: [['School bus stops inside Ocean Park. Apply by March for August.', 'CBM faculty member']] },
  { id: 'p9', cat: 'shops', type: 'Supermarket', name: 'Lakeside Mart S2.10', area: 'Ocean Park', addr: 'S2.10, Ocean Park', price: 1, min: 6, recs: 8, hours: 'Daily 06:00–22:00', x: 73, y: 57, checked: -5,
    tips: [['Imported cheese and bread on the back wall. Delivery in an hour through their app.', 'CECS faculty member']] },
  { id: 'p10', cat: 'shops', type: 'Tailor', name: 'Thu’s Tailor', area: 'Gia Lâm (other)', addr: 'Ngô Xuân Quảng, Gia Lâm', price: 2, min: 12, recs: 3, hours: 'Daily 08:00–19:00', x: 55, y: 70, checked: -45,
    tips: [['Suits in a week; bring a photo of what you want.', 'CBM faculty member']] },
  { id: 'p11', cat: 'shops', type: 'Laundry', name: 'Fresh Fold Laundry', area: 'Ocean Park', addr: 'Ruby R2 podium, Ocean Park', price: 1, min: 7, recs: 2, hours: 'Daily 07:00–21:00', x: 84, y: 63, checked: -70, tips: [] },
  { id: 'p12', cat: 'food', type: 'Phở', name: 'Phở Bà Lan', area: 'Ocean Park', addr: 'S1.12 street, Ocean Park', price: 1, min: 6, recs: 9, hours: 'Daily 06:00–13:00', x: 70, y: 61, checked: -12,
    tips: [['Order phở bò tái; go before 08:00 on weekends or wait for a table.', 'CAS faculty member']] },
  { id: 'p13', cat: 'food', type: 'Café', name: 'Lake Light Coffee', area: 'Ocean Park', addr: 'Lakeside walk, Ocean Park', price: 2, min: 5, recs: 6, hours: 'Daily 07:00–22:00', x: 79, y: 52, checked: -8,
    tips: [['Quiet upstairs for marking papers; good egg coffee.', 'CECS faculty member']] },
  { id: 'p14', cat: 'food', type: 'Vegetarian', name: 'Green Bowl Vegetarian', area: 'Long Biên', addr: 'Nguyễn Sơn, Long Biên', price: 2, min: 22, recs: 4, hours: 'Daily 10:00–21:00', x: 40, y: 44, checked: -50, tips: [] },
  { id: 'p15', cat: 'sports', type: 'Sports hall', name: 'Ocean Park Sports Hall', area: 'Ocean Park', addr: 'Park zone 2, Ocean Park', price: 1, min: 8, recs: 7, hours: 'Daily 06:00–22:00', x: 86, y: 76, checked: -25,
    tips: [['Badminton courts book out by Thursday for the weekend.', 'CHS faculty member']] },
  { id: 'p16', cat: 'sports', type: 'Swimming pool', name: 'Blue Lane Pool', area: 'Ocean Park', addr: 'Sapphire S2, Ocean Park', price: 2, min: 9, recs: 3, hours: 'Daily 06:00–21:00', x: 66, y: 70, checked: -35, tips: [] },
  { id: 'p17', cat: 'sports', type: 'Music classes', name: 'Ocean Music School', area: 'Ocean Park', addr: 'Ruby R4 podium, Ocean Park', price: 2, min: 8, recs: 3, hours: 'Tue–Sun 09:00–20:00', x: 83, y: 57, checked: -18,
    tips: [['Piano lessons in English for children and adults.', 'CECS faculty member']] },
  { id: 'p18', cat: 'trips', type: 'Weekend trip', name: 'Tràng An, Ninh Bình', area: 'Further away', addr: 'Ninh Bình, about 2 hours by car', price: 2, min: 120, recs: 8, hours: '', x: 0, y: 0, offMap: true, checked: -100,
    tips: [['Take the boat early, before the tour buses. Stay one night.', 'CAS faculty member']] },
  { id: 'p19', cat: 'trips', type: 'Day trip', name: 'Bát Tràng ceramic village', area: 'Gia Lâm (other)', addr: 'Bát Tràng, Gia Lâm', price: 1, min: 25, recs: 5, hours: 'Daily 08:00–17:00', x: 30, y: 78, checked: -80,
    tips: [['Great with kids: paint your own cup.', 'CHS faculty member']] },
  { id: 'p20', cat: 'transport', type: 'Ride app', name: 'Electric taxi app', area: 'Ocean Park', addr: 'App, pay by card or cash', price: 1, min: 0, recs: 9, hours: 'Any time', x: 0, y: 0, offMap: true, checked: -14,
    tips: [['The cars wait at the Ocean Park gate; ask for the campus gate in the notes.', 'CECS faculty member']] },
  { id: 'p21', cat: 'transport', type: 'Motorbike rental', name: 'Easy Ride Rentals', area: 'Gia Lâm (other)', addr: 'Cổ Bi, Gia Lâm', price: 1, min: 10, recs: 2, hours: 'Daily 08:00–18:00', x: 58, y: 62, checked: -260, tips: [] },
];
const PLACE_HIDDEN = [ // in the admin list only
  { id: 'p22', cat: 'shops', type: 'Bakery', name: 'Morning Crust Bakery', area: 'Ocean Park', addr: 'S2.05, Ocean Park', price: 2, min: 6, recs: 1, hours: 'Daily 06:30–20:00', x: 74, y: 64, checked: -2, tips: [], hidden: true, note: 'Suggested in the app; not checked yet' },
];

const GUIDES = [
  { id: 'visa', title: 'Visas, work permits and residence cards', short: 'Visas & work permits', updated: -9,
    lead: 'HR applies for your work permit and temporary residence card (TRC). You provide documents and attend one appointment.',
    steps: ['Before you travel, send HR your degree, criminal record check and health certificate, legalised where required.', 'HR applies for the work permit; it usually takes about 15 working days.', 'With the work permit, HR applies for your TRC. You go once to give fingerprints.', 'Keep the TRC with you; it replaces visa stamps for re-entry.'],
    docs: ['Passport valid for at least 12 months', 'Degree certificate (legalised)', 'Criminal record check from your home country', 'Health certificate from an approved clinic', 'Two photos, 4×6 cm, white background'] },
  { id: 'family', title: 'Bringing your family (dependants)', short: 'Dependants', updated: -30,
    lead: 'Your spouse and children can get dependant TRCs once yours is issued.',
    steps: ['Send HR your marriage certificate and children’s birth certificates (legalised and translated).', 'HR applies for dependant TRCs after your own TRC is issued.', 'School-age children: start school applications early, as places fill in spring.'],
    docs: ['Marriage certificate', 'Birth certificates', 'Passports of each family member'] },
  { id: 'residence', title: 'Temporary residence registration', short: 'Residence registration', updated: -30,
    lead: 'Every foreigner must be registered at their address. Your landlord or building management usually does it within 24 hours of moving in.',
    steps: ['Ask your landlord to register you as soon as you move in.', 'Keep a photo of the confirmation; HR may ask for it.', 'Register again each time you move.'], docs: ['Passport', 'TRC or visa', 'Lease contract'] },
  { id: 'tax', title: 'Personal income tax', short: 'Income tax', updated: -14,
    lead: 'Tax is deducted from your salary each month. HR files the annual finalisation for you if you authorise them.',
    steps: ['Give HR your tax code or let HR register one for you in your first month.', 'Register dependants to lower your taxable income.', 'In March, sign the authorisation so HR can finalise your tax for the year.'], docs: ['Passport', 'Dependants’ documents, if any'] },
  { id: 'bank', title: 'Banking and money transfers', short: 'Banking', updated: -20,
    lead: 'Salary is paid into a Vietnamese bank account. HR has an agreement with a partner bank for quick account opening on campus.',
    steps: ['Open an account at the campus bank desk in your first week (passport and work permit or HR letter).', 'Send HR your account details for payroll.', 'For transfers abroad, bring your labour contract and tax receipts to the bank.'], docs: ['Passport', 'Work permit or HR letter', 'Labour contract (for transfers abroad)'] },
  { id: 'insurance', title: 'Health insurance', short: 'Health insurance', updated: -45,
    lead: 'You are covered by social health insurance and the university’s private plan from your start date.',
    steps: ['HR enrols you; your card arrives in about two weeks.', 'Ask clinics for direct billing; otherwise keep invoices and claim through HR.', 'Add family members to the private plan within 30 days of their arrival.'], docs: ['Insurance card', 'Invoices with the clinic’s tax code'] },
  { id: 'contract', title: 'Your contract, pay and leave', short: 'Contract, pay & leave', updated: -60,
    lead: 'Salary is paid on the last working day of each month. Leave is requested in the HR portal.',
    steps: ['Check your payslip in the HR portal each month.', 'Request leave in the portal at least two weeks ahead.', 'Talk to HR before booking travel during teaching weeks.'], docs: ['Labour contract', 'Leave balance in the HR portal'] },
  { id: 'arrive', title: 'Arriving and leaving', short: 'Arriving & leaving', updated: -25,
    lead: 'HR meets new faculty at the airport and helps with the first week. When you leave, HR closes your permits and tax.',
    steps: ['Send HR your flight details at least a week ahead.', 'The airport pick-up driver will hold a sign with your name.', 'Leaving: tell HR three months ahead so they can cancel your work permit and TRC and finalise tax.'], docs: ['Flight details', 'Exit checklist from HR'] },
];

const LIVING = [
  { id: 'emergency', title: 'Emergencies', lead: 'Police 113 · Fire 114 · Ambulance 115. Most operators speak Vietnamese only, so ask a colleague or your building reception to call with you if you can.',
    body: ['Save your building reception’s number and your buddy’s number in your phone on day one.', 'For urgent but non-life-threatening problems, the international hospitals’ hotlines answer in English.', 'Campus security can help on campus at any hour.'] },
  { id: 'firstweek', title: 'First-week setup', lead: 'A SIM card, a ride app, a messaging app and a bank account cover most of daily life.',
    body: ['Buy a SIM at the airport or a phone shop; bring your passport.', 'Install the main messaging app: landlords, clinics and shops all use it.', 'Install a ride app and a food delivery app.', 'Open your bank account through HR (see the official guide).'] },
  { id: 'around', title: 'Getting around', lead: 'Electric taxis and ride apps are cheap and reliable. Many colleagues never drive.',
    body: ['Campus shuttle runs from Ocean Park every 20 minutes at rush hour.', 'Riding a motorbike needs a Vietnamese licence; HR can help you convert yours.', 'Traffic is heaviest 07:00–09:00 and 17:00–19:00.'] },
  { id: 'seasons', title: 'Seasons and air quality', lead: 'Hot, humid summers (May–Sep) and cool, damp winters (Dec–Feb). Air quality is worst in winter.',
    body: ['Check an air quality app each morning in winter; many colleagues use an air purifier at home.', 'Typhoon season brings heavy rain from July to September.', 'A dehumidifier helps in the damp spring months.'] },
  { id: 'tet', title: 'Tết and public holidays', lead: 'Tết (Lunar New Year) is the biggest holiday; shops and services close for several days.',
    body: ['Stock up on groceries before Tết.', 'Book flights months ahead if you travel at Tết.', 'Other holidays: 30 April, 1 May and 2 September.'] },
  { id: 'etiquette', title: 'Etiquette and daily life', lead: 'Small courtesies go a long way.',
    body: ['Take your shoes off when visiting a home.', 'Use both hands to give or receive something from an older person.', 'Bargaining is normal at markets, not in shops with price tags.'] },
  { id: 'language', title: 'Learning Vietnamese', lead: 'A few phrases make a big difference with neighbours and drivers.',
    body: ['The university runs a free beginners’ course for staff each semester.', 'Start with greetings, numbers and “bao nhiêu tiền?” (how much?).', 'Ask your buddy to practise with you over coffee.'] },
];

const CHECKLIST = [
  { id: 'c1', when: 'Before you arrive', items: [['Send HR your documents for the work permit', 'See the official guide on visas'], ['Send HR your flight details', 'At least a week before'], ['Choose a buddy', 'Pick from the volunteer list']] },
  { id: 'c2', when: 'First week', items: [['Get a SIM card and install the messaging app', ''], ['Open your bank account at the campus desk', 'Bring your passport'], ['Ask your landlord to register your address', 'Within 24 hours of moving in'], ['Collect your staff card and set up your account', 'IT support, ground floor']] },
  { id: 'c3', when: 'First month', items: [['Give HR your tax code', ''], ['Find a clinic and a dentist near you', 'See Places › Healthcare'], ['Join a plan in the social hub', 'Badminton, a phở tour, a day trip']] },
  { id: 'c4', when: 'By day 90', items: [['Check your TRC has been issued', ''], ['Sign up for the beginners’ Vietnamese course', '']] },
];

const CONTACTS = [
  { id: 'hr', name: 'HR · International faculty', who: 'Help with permits, contracts, pay, tax and insurance', phone: '(+84) 24 0000 1100', email: 'hr-international@university.example', hours: 'Mon–Fri 08:30–17:30' },
  { id: 'it', name: 'IT support', who: 'Accounts, Wi-Fi, email, classroom equipment', phone: '(+84) 24 0000 2200', email: 'it-support@university.example', hours: 'Mon–Sat 07:30–20:00' },
];

// People. nat: shown only if showNat is true.
const PEOPLE = [
  { id: 'sofia', first: 'Sofia', last: 'Romano', college: 'CECS', title: 'Assistant Professor', nat: 'Italy', langs: ['Italian', 'English'], interests: ['Running', 'Cooking'], area: 'Ocean Park', joined: -12, isNew: true, tone: '#D9822B' },
  { id: 'james', first: 'James', last: 'Okafor', college: 'CBM', title: 'Senior Lecturer', nat: 'United Kingdom', showNat: true, langs: ['English'], interests: ['Running', 'Football', 'Cooking'], area: 'Ocean Park', joined: -900, years: 3, tone: '#2F6FD6',
    buddy: { on: true, cap: 2, note: 'Happy to help with housing, running routes and anything at CBM.' } },
  { id: 'admin', first: 'Mai', last: 'Pham', college: 'Faculty Affairs', title: 'Faculty Hub admin', langs: ['Vietnamese', 'English'], interests: [], tone: '#C8312F', admin: true },
  { id: 'kenji', first: 'Kenji', last: 'Tanaka', college: 'CECS', title: 'Associate Professor', nat: 'Japan', showNat: true, langs: ['Japanese', 'English'], interests: ['Cycling', 'Photography'], area: 'Ocean Park', joined: -1100, years: 3, tone: '#D97706',
    buddy: { on: true, cap: 2, load: 1, note: 'Happy to help with housing, schools and getting around Ocean Park.' } },
  { id: 'markus', first: 'Markus', last: 'Weber', college: 'CECS', title: 'Lecturer', nat: 'Germany', showNat: true, langs: ['German', 'English'], interests: ['Hiking', 'Football'], area: 'Long Biên', joined: -760, years: 2, tone: '#2563EB',
    buddy: { on: true, cap: 2, load: 0, note: 'I moved with two kids, so ask me about schools and visas for family.' } },
  { id: 'sophie', first: 'Sophie', last: 'Bernard', college: 'CHS', title: 'Assistant Professor', nat: 'Switzerland', showNat: false, langs: ['French', 'German', 'English'], interests: ['Yoga', 'Cooking'], area: 'Ocean Park', joined: -1500, years: 4, tone: '#7B4FB8',
    buddy: { on: true, cap: 1, load: 0, note: 'Coffee on campus any week. I know the healthcare side well.' } },
  { id: 'priya', first: 'Priya', last: 'Raman', college: 'CBM', title: 'Associate Professor', nat: 'India', showNat: true, langs: ['Hindi', 'Tamil', 'English'], interests: ['Running', 'Music'], area: 'Ocean Park', joined: -680, years: 2, tone: '#0F8A7E',
    buddy: { on: true, cap: 3, load: 1, note: 'Vegetarian food, saris and the best tailors: I can help!' } },
  { id: 'daniel', first: 'Daniel', last: 'Moore', college: 'CHS', title: 'Lecturer', nat: 'Australia', showNat: true, langs: ['English'], interests: ['Badminton', 'Football'], area: 'Gia Lâm', joined: -400, years: 1, tone: '#1F9AA8',
    buddy: { on: true, cap: 3, load: 2, note: 'Join our Sunday badminton and you will know half the faculty by Christmas.' } },
  { id: 'laura', first: 'Laura', last: 'Pérez', college: 'CAS', title: 'Assistant Professor', nat: 'Spain', showNat: true, langs: ['Spanish', 'English'], interests: ['Photography', 'Hiking'], area: 'Long Biên', joined: -820, years: 2, tone: '#9333EA',
    buddy: { on: true, cap: 1, load: 1, note: 'Weekend trips and photography walks.' } },
  { id: 'ahmed', first: 'Ahmed', last: 'Hassan', college: 'CECS', title: 'Lecturer', nat: 'Egypt', showNat: true, langs: ['Arabic', 'English'], interests: ['Football'], area: 'Ocean Park', joined: -20, isNew: true, tone: '#B45309' },
  { id: 'lena', first: 'Lena', last: 'Fischer', college: 'CAS', title: 'Assistant Professor', nat: 'Austria', langs: ['German', 'English'], interests: ['Yoga'], area: 'Long Biên', joined: -9, isNew: true, tone: '#DB2777' },
];

const POSTS = [
  { id: 'po1', kind: 'plan', by: 'daniel', ago: 2, text: 'Badminton this Sunday morning at the Ocean Park sports hall. Beginners welcome; we need two more for doubles.', at: [3, '08:00'], place: 'Ocean Park Sports Hall', spots: 6, going: ['laura', 'kenji', 'priya'], comments: [['kenji', 'I’ll bring spare rackets.']] },
  { id: 'po2', kind: 'plan', by: 'laura', ago: 5, text: 'Driving to Ninh Bình for the weekend. Two free seats; we’ll share fuel and tolls.', at: [9, 'Sat–Sun'], place: 'Tràng An, Ninh Bình', spots: 4, going: ['markus'], comments: [] },
  { id: 'po3', kind: 'question', by: 'kenji', ago: 20, text: 'Has anyone found a piano teacher for a 9-year-old near Ocean Park?', comments: [['priya', 'Ocean Music School does lessons in English. It’s on the map.'], ['sophie', 'Same, our daughter goes there on Saturdays.']], place: 'Ocean Music School' },
  { id: 'po4', kind: 'tip', by: 'priya', ago: 30, text: 'The campus bank desk opens accounts in 20 minutes if you bring the HR letter. Much faster than the branch.', comments: [] },
  { id: 'po5', kind: 'plan', by: 'markus', ago: 48, text: 'Phở tour in the Old Quarter: four stops, two hours, very hungry people only.', at: [5, '17:30'], place: 'Old Quarter', spots: 8, going: ['laura', 'priya', 'daniel', 'kenji', 'sophie'], comments: [] },
];

const NOTIFS = [
  { to: 'sofia', text: 'Welcome to the Faculty Hub! Start with your first-90-days checklist.', go: '#/checklist' },
  { to: 'james', text: 'A new colleague, Sofia Romano (CECS), joined 12 days ago.', go: '#/buddy' },
  { to: 'admin', text: 'Report: “Opening hours changed” on Easy Ride Rentals.', go: '#/manage/reports' },
];
const REPORTS = [
  { id: 'r1', kind: 'place', ref: 'p21', by: 'priya', text: 'Opening hours changed: now closed on Sundays.', ago: 1 },
];
