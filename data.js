// Made-up data. Phone numbers use the 555-01xx range, which never rings anyone.
const DATA = {
  leads: [
    { name: "Marlow Online Coaching", person: "Tess Marlow", phone: "(512) 555-0142", city: "Austin, TX", zone: "America/Chicago", what: "Online coaching, busy moms", ig: "tessmarlowfit", owner: "Devin", status: "New", note: "" },
    { name: "Ironside Strength", person: "Cole Ibarra", phone: "(602) 555-0117", city: "Phoenix, AZ", zone: "America/Phoenix", what: "Online programs and a small gym", ig: "ironsidecole", owner: "Devin", status: "New", note: "" },
    { name: "Priya Nair Fitness", person: "Priya Nair", phone: "(305) 555-0168", city: "Miami, FL", zone: "America/New_York", what: "Online coaching, women over 40", ig: "priyanairfit", owner: "Devin", status: "Call back", note: "With a client. Said after lunch is better.", next: "Today, 1:30 PM" },
    { name: "Lift with Oren", person: "Oren Baptiste", phone: "(310) 555-0129", city: "Los Angeles, CA", zone: "America/Los_Angeles", what: "Online coaching", ig: "liftwithoren", owner: "Devin", status: "New", note: "" },
    { name: "Northgate Personal Training", person: "", phone: "(940) 555-0183", city: "Denton, TX", zone: "America/Chicago", what: "Personal trainer", ig: "", owner: "Devin", status: "Voicemail", note: "" },
    { name: "Hollis Prep Team", person: "Dana Hollis", phone: "(407) 555-0155", city: "Orlando, FL", zone: "America/New_York", what: "Online contest prep", ig: "hollisprep", owner: "Marcus", status: "Demo booked", note: "Gets around 30 DMs a week, answers them at night.", next: "Mon, 2:00 PM" },
    { name: "Fit After Fifty KC", person: "Ruth Ansel", phone: "(816) 555-0136", city: "Kansas City, MO", zone: "America/Chicago", what: "In person and online", ig: "fitafterfiftykc", owner: "Marcus", status: "New", note: "" },
    { name: "Vance Mobility", person: "Theo Vance", phone: "(303) 555-0171", city: "Denver, CO", zone: "America/Denver", what: "Online coaching", ig: "vancemobility", owner: "Marcus", status: "Not interested", note: "Already has a setter." },
  ],
  deals: [
    { name: "Reyes Training", closer: "Devin", stage: "Paid", date: "Dec 6", pay: 250, sent: "Dec 9" },
    { name: "Kestrel Coaching", closer: "Marcus", stage: "Paid", date: "Nov 28", pay: 250, sent: "Dec 1" },
    { name: "Bright Barbell", closer: "Marcus", stage: "Paid", date: "Dec 21", pay: 250 },
    { name: "Summit Physique", closer: "Devin", stage: "Launch list", date: "Dec 29" },
    { name: "Strong Start Coaching", closer: "Marcus", stage: "Launch list", date: "Dec 30" },
  ],
  demos: [
    { name: "Copperline Fitness", closer: "Devin", when: "Today, 3:00 PM", note: "Gets about 20 DMs a week. Answers them at night." },
    { name: "Hollis Prep Team", closer: "Marcus", when: "Mon, 2:00 PM", note: "Gets about 30 DMs a week." },
  ],
  announcements: [
    { from: "Rylee", when: "Today", text: "New online coaches are at the top of the list. Check the time zone before you dial." },
    { from: "Rylee", when: "Monday", text: "Post your best call of the week in Discord so everybody can hear it." },
  ],
  client: {
    name: "Reyes Training", handle: "reyestraining", day: 18, booked: 7, goal: 10, reply: "9 sec", leads: 64,
    calls: [
      { lead: "Jordan P.", when: "Today, 4:00 PM", why: "Wants to lose 25 lb before a wedding in May" },
      { lead: "Sam K.", when: "Tomorrow, 11:30 AM", why: "Trains 4 days a week, stuck on the same weight" },
      { lead: "Alicia M.", when: "Mon, 6:15 PM", why: "Had a baby 8 months ago, wants a home plan" },
    ],
    funnel: [["DM'd you", 64], ["Talked with Setfy", 51], ["Got your link", 15], ["Booked a call", 7]],
    chats: [
      { who: "mike.dunner", state: "needs", why: "Current client asking for a refund", when: "12 min ago", messages: [["lead", "hey im already in the program and i want my money back"], ["note", "Setfy stopped here and left this one for you."]] },
      { who: "carla_lifts", state: "needs", why: "Asked something only you know", when: "1 hr ago", messages: [["lead", "FIT"], ["bot", "hey carla! what's got you looking for help right now?"], ["lead", "i follow your page. do you do in person in tulsa in march?"], ["note", "Setfy doesn't know your March schedule, so it asked you."]] },
      { who: "jordanpryor", state: "booked", why: "Booked for today, 4:00 PM", when: "2 hr ago", messages: [["lead", "FIT"], ["bot", "yo jordan! what are you trying to change first, weight, strength or both?"], ["lead", "weight. wedding in may lol need to drop like 25"], ["bot", "love that, may gives us real time. what's been the hardest part so far?"], ["lead", "eating at night"], ["bot", "super common. best next step is a quick call with coach so he can map it out. today at 4 or tomorrow at 11:30?"], ["lead", "today at 4"], ["bot", "you're in for 4:00 PM today. talk soon!"]] },
      { who: "sean.wex", state: "talking", why: "Answering questions", when: "3 hr ago", messages: [["lead", "how much is it"], ["bot", "depends on the plan, coach goes over it on the call. what are you hoping to get out of it?"]] },
    ],
  },
  clients: [
    { name: "Reyes Training", closer: "Devin", state: "Live", booked: "7 of 10", day: "Day 18 of 30", needs: 2 },
    { name: "Kestrel Coaching", closer: "Marcus", state: "Live", booked: "12 of 10", day: "Day 26 of 30", needs: 0 },
    { name: "Bright Barbell", closer: "Marcus", state: "Setting up", booked: "None yet", day: "Waiting on their setup form", needs: 1 },
  ],
  team: [
    { name: "Devin", dials: 34, pickups: 11, booked: 2, week: 6 },
    { name: "Marcus", dials: 41, pickups: 9, booked: 1, week: 4 },
  ],
};
