/** Example words for the drawn screens. They're made up, and every page that shows them says so. */
export type Sample = { title: string; open: string; detail: string; action: string; rows: [string, string][] };
const s = (title: string, open: string, detail: string, action: string, ...rows: [string, string][]): Sample => ({ title, open, detail, action, rows });
export const SAMPLES: Record<string, Sample> = {
  productivity: s("Today", "Read chapter 4", "12 of 30 minutes done", "Go on", ["Water the plants", "5 minutes"], ["Write to the landlord", "20 minutes"], ["Portuguese, unit 6", "15 minutes"]),
  habits: s("Today", "Stretch", "Done 4 times this week", "Mark as done", ["Take vitamins", "Done"], ["Walk after lunch", "Not yet"], ["Lights out at 11", "Tonight"]),
  tasks: s("Today", "Send the lease", "Due today, for Omar", "Mark as done", ["Book the van", "Friday"], ["Measure the shelves", "Saturday"], ["Order a filter", "Next week"]),
  journaling: s("Wednesday", "What was the walk like?", "Yesterday you wrote 6 lines", "Write", ["Rain, and a borrowed coat", "Tuesday"], ["Mum called twice", "Sunday"], ["New keys", "Friday"]),
  wellness: s("Today", "Evening dose at 20:00", "One tablet, with food", "Mark as taken", ["Slept", "6 h 40 min"], ["Blood pressure", "118 over 76"], ["Next visit", "14 January"]),
  fitness: s("Easy run", "5 kilometres", "Slow enough to talk", "Start", ["Tuesday", "4.2 km, 27 min"], ["Saturday", "6.0 km, 39 min"], ["Longest this month", "8.1 km"]),
  finance: s("December", "€412.60 left", "Until the 31st, after rent", "Add an entry", ["Groceries", "−€38.20"], ["Train to Porto", "−€24.00"], ["Refund, headphones", "+€79.00"]),
  banking: s("Accounts", "€2,840.15", "Current account, ending in 4417", "Pay someone", ["Rosa Lima", "−€45.00"], ["Salary", "+€2,310.00"], ["Water company", "−€31.75"]),
  shopping: s("Lamps", "Linen shade, 40 cm", "€64, arrives Friday", "Add to cart", ["Brass wall lamp", "€89"], ["Paper lantern", "€22"], ["Desk lamp, black", "€58"]),
  food: s("Lunch", "On its way", "At your door around 12:50", "See where it is", ["Lentil soup", "Ordered last week"], ["Green curry", "25 min, €2.40"], ["Two flatbreads", "18 min, €1.90"]),
  education: s("Fractions", "Which is larger, 2/3 or 3/5?", "Question 4 of 9", "Answer", ["Halves and quarters", "Done"], ["Adding fractions", "Next"], ["Fractions on a line", "Later"]),
  kids: s("Letters", "Find the M", "M, like moon", "Listen again", ["Moon", "M"], ["Sock", "S"], ["Tent", "T"]),
  social: s("Home", "Ines finished the kiln", "8 photos, 20 minutes ago", "Reply", ["Tomás", "Is the pool open?"], ["Aiko", "Found the recipe"], ["Allotment group", "Spade returned"]),
  messaging: s("Chats", "Noor", "I'll bring the ladder", "Answer", ["Building 12", "The lift works again"], ["Pedro", "You: see you at 8"], ["Dr Sousa's office", "Your letter is ready"]),
  ai: s("Ask", "Summarise the meeting notes", "From 3 files you added", "Ask", ["Compare two contracts", "Yesterday"], ["Rewrite the notice", "Monday"], ["List what's missing", "12 December"]),
  travel: s("Lisbon to Porto", "Train 125, 14:09", "Platform 3, coach 21, seat 46", "Show the ticket", ["Santa Apolónia", "14:09"], ["Coimbra-B", "15:44"], ["Porto Campanhã", "17:05"]),
  lifestyle: s("Tonight", "Leek and white bean soup", "35 minutes, 6 ingredients", "Start cooking", ["Quick pickles", "10 min"], ["Oat bread", "2 h"], ["Baked pears", "45 min"]),
  faith: s("Today", "Asr at 15:42", "In 38 minutes, for Lisbon", "Remind me", ["Maghrib", "18:14"], ["Isha", "19:39"], ["Fajr", "06:18"]),
  reading: s("Reading", "The Leopard", "Page 112 of 280", "Go on", ["Middlemarch", "Not started"], ["A Field Guide to Stones", "Page 40"], ["Letters to Olga", "Finished"]),
  creative: s("Work", "Poster for the choir", "Changed 10 minutes ago", "Open", ["Label, green", "A6"], ["Sketch 14", "1080 by 1350"], ["Menu, winter", "A5, 2 pages"]),
  developer: s("Status", "Checkout is failing", "Since 14:02, error 502", "Open the logs", ["Search", "Fine"], ["Image service", "Slow, 1.8 s"], ["Last deploy", "13:58, by Ana"]),
  utility: s("Convert", "250 g is 8.8 oz", "Rounded to one decimal", "Copy", ["100 g", "3.5 oz"], ["500 g", "17.6 oz"], ["1 kg", "35.3 oz"]),
};
export const KIND_TO_SAMPLE = (id: string | undefined) => SAMPLES[id ?? "productivity"] ?? SAMPLES.productivity;
