const app = document.getElementById("app");
const toastBox = document.getElementById("toast");
const root = document.documentElement;
const ME = "Devin";
const state = { lead: 0, scope: "mine", status: "All", query: "", chat: 0, script: "cold", booking: false, adding: false, menu: false };

const ICONS = {
  home: "M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z",
  phone: "M5 3h4l2 5-2.5 1.5a12 12 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z",
  calendar: "M4 5h16v16H4zM4 10h16M8 2v5M16 2v5",
  pay: "M3 5h18v14H3zM3 10h18M7 15h4",
  script: "M6 2h9l4 4v16H6zM9 9h7M9 13h7M9 17h4",
  board: "M4 20h4v-7H4zM10 20h4V4h-4zM16 20h4V9h-4z",
  news: "M3 10v5h4l9 5V5l-9 5zM20 9v7",
  chat: "M3 4h18v13H9l-6 5z",
  people: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-7 7-7s7 3 7 7M17 4a4 4 0 0 1 0 7M18 14c2.5.7 4 3.5 4 7",
  list: "M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1",
};
const VIEWS = {
  client: { who: "Reyes Training", role: "Client", action: null, groups: [["", [["home", "Overview", "home"], ["chats", "Chats", "chat"], ["calls", "Booked calls", "calendar"], ["plan", "My plan", "pay"]]]] },
  employee: { who: "Devin", role: "Closer", action: ["Start calling", "employee/call"], groups: [
    ["Main", [["home", "Overview", "home"], ["leads", "Call list", "list"], ["demos", "My demos", "calendar"], ["pay", "My pay", "pay"]]],
    ["Team", [["scripts", "Scripts", "script"], ["board", "Leaderboard", "board"], ["news", "Announcements", "news"]]]] },
  owner: { who: "Rylee", role: "Owner", action: null, groups: [
    ["Business", [["home", "Overview", "home"], ["clients", "Clients", "people"], ["launch", "Launch list", "list"]]],
    ["Team", [["closers", "Closers", "phone"], ["pay", "Pay", "pay"], ["news", "Announcements", "news"]]]] },
};

// h("p", {class: "x"}, child, "text"). Text goes in as text, never as HTML.
function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === false) continue;
    if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? "" : value);
  }
  node.append(...children.flat(Infinity).filter((child) => child !== null && child !== undefined && child !== false));
  return node;
}
function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", ICONS[name]);
  svg.append(path);
  return svg;
}

let toastTimer;
function toast(text, undo) {
  clearTimeout(toastTimer);
  toastBox.replaceChildren(h("span", {}, text), undo ? h("button", { type: "button", class: "link", onclick: () => { undo(); toastBox.classList.remove("show"); render(); } }, "Undo") : "");
  toastBox.classList.add("show");
  toastTimer = setTimeout(() => toastBox.classList.remove("show"), 6000);
}

const go = (path) => { location.hash = path; };
const button = (text, onclick, kind = "secondary") => h("button", { type: "button", class: kind, onclick }, text);
const money = (amount) => `$${amount.toLocaleString("en-US")}`;
const sum = (list, key) => list.reduce((total, item) => total + (item[key] ?? 0), 0);
const localTime = (zone) => new Date().toLocaleTimeString("en-US", { timeZone: zone, hour: "numeric", minute: "2-digit" });
const localHour = (zone) => Number(new Date().toLocaleString("en-US", { timeZone: zone, hour: "numeric", hourCycle: "h23" }));
const heading = (text, sub, ...extra) => h("header", { class: "heading" }, h("div", {}, h("h1", {}, text), sub ? h("p", {}, sub) : null), ...extra);
const panel = (title, ...body) => h("section", { class: "panel" }, title ? h("h2", {}, title) : null, ...body);
const numbers = (items) => h("dl", { class: "numbers" }, items.map(([label, value, note, tone]) => h("div", {}, h("dt", {}, label), h("dd", { class: tone }, String(value)), note ? h("dd", { class: "note" }, note) : null)));
const layout = (middle, side) => h("div", { class: "columns" }, h("div", { class: "middle" }, middle), h("aside", { class: "right" }, side));
const facts = (items) => h("dl", { class: "facts" }, items.map(([label, value]) => h("div", {}, h("dt", {}, label), h("dd", {}, String(value)))));
const table = (columns, rows) => {
  // Phones show each row as a small stack, so every cell carries its column name.
  for (const line of rows) [...line.children].forEach((cell, index) => { cell.dataset.label = columns[index]; cell.toggleAttribute("data-empty", !cell.textContent); });
  return h("div", { class: "scroll" }, h("table", {}, h("thead", {}, h("tr", {}, columns.map((label) => h("th", { scope: "col" }, label)))), h("tbody", {}, rows)));
};
const row = (cells) => h("tr", {}, cells.map((cell, index) => index ? h("td", {}, cell) : h("th", { scope: "row" }, cell)));
const steps = (items) => h("ol", { class: "steps" }, items.map(([name, text, label, onclick]) => h("li", {}, h("div", {}, h("strong", {}, name), h("p", {}, text)), button(label, onclick))));

function themeButton() {
  const dark = root.dataset.theme === "dark";
  return h("button", { type: "button", class: "theme", onclick: () => {
    root.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem("setfy-theme", root.dataset.theme); } catch { /* Private windows can't save it. The switch still works. */ }
    render();
  } }, dark ? "Light mode" : "Dark mode");
}

/* Logins */
function loginPage({ title, text, corner, next, foot }) {
  return h("div", { class: "door" },
    h("header", {}, h("img", { src: "logo.png", alt: "Setfy" }), h("div", {}, corner, themeButton())),
    h("main", {}, h("h1", {}, title), h("p", { class: "muted" }, text),
      h("form", { onsubmit: (event) => { event.preventDefault(); go(next); } },
        h("label", { for: "email" }, "Email"), h("input", { id: "email", type: "email", autocomplete: "off" }),
        h("label", { for: "password" }, "Password"), h("input", { id: "password", type: "password", autocomplete: "off" }),
        h("button", { type: "submit", class: "primary" }, "Log in")),
      h("p", { class: "muted small" }, foot)),
    h("footer", {}, "This is a mockup with made-up names and numbers. Leave the boxes empty and press Log in."));
}
const clientLogin = () => loginPage({ title: "Client login", text: "See your leads, your chats and the calls Setfy booked for you.", corner: h("a", { href: "#employee" }, "Employee login"), next: "client/home", foot: "Can't get in? Email hello@setfyai.com." });
const employeeLogin = () => loginPage({ title: "Employee login", text: "For the Setfy team.", corner: h("a", { href: "#" }, "Client login"), next: "employee/home", foot: "New here? Ask Rylee to send you an invite." });

function ownerLogin() {
  const canvas = h("canvas", { "aria-hidden": "true" });
  const logo = h("img", { src: "logo.png", alt: "Setfy", class: "vault-logo" });
  const box = h("div", { class: "vault-panel" });
  const page = h("main", { class: "vault" }, canvas, logo, h("a", { href: "#employee/home", class: "vault-back" }, "Back"), box);
  let lines;
  const codeStep = () => {
    box.replaceChildren(h("h1", {}, "Check your phone"), h("form", { onsubmit: (event) => {
      event.preventDefault();
      page.classList.add("leaving");
      lines.launch();
      setTimeout(() => go("owner/home"), lines.still ? 0 : 750);
    } }, h("label", { for: "code" }, "6-digit code"), h("input", { id: "code", class: "code", inputmode: "numeric", maxlength: "6", autocomplete: "off" }), h("button", { type: "submit", class: "primary" }, "Open dashboard")));
    box.querySelector("input").focus();
  };
  box.append(h("h1", {}, "Owner"), h("form", { onsubmit: (event) => { event.preventDefault(); codeStep(); } },
    h("label", { for: "email" }, "Email"), h("input", { id: "email", type: "email", autocomplete: "off" }),
    h("label", { for: "password" }, "Password"), h("input", { id: "password", type: "password", autocomplete: "off" }),
    h("button", { type: "submit", class: "primary" }, "Continue")));
  setTimeout(() => { lines = speedLines(canvas, logo); });
  return page;
}

/* Employee */
const me = () => DATA.team.find((person) => person.name === ME);
const mine = (list) => list.filter((item) => (item.closer ?? item.owner) === ME);
const openLead = (index) => { state.lead = index; state.booking = false; if (location.hash === "#employee/call") render(); else go("employee/call"); };
const news = (limit) => h("ul", { class: "news" }, DATA.announcements.slice(0, limit).map((post) => h("li", {}, h("p", {}, post.text), h("p", { class: "muted small" }, `${post.from}, ${post.when}`))));
const teamToday = () => table(["Closer", "Dials", "Booked"], DATA.team.map((person) => row([person.name, String(person.dials), String(person.booked)])));

function employeeHome() {
  const stats = me();
  const callBack = DATA.leads.findIndex((lead) => lead.owner === ME && lead.status === "Call back");
  const demo = mine(DATA.demos)[0];
  const launch = mine(DATA.deals).find((deal) => deal.stage === "Launch list");
  const fresh = mine(DATA.leads).filter((lead) => lead.status === "New").length;
  return [heading("Overview", new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })),
    numbers([["Dials today", stats.dials], ["Pickups today", stats.pickups], ["Demos booked today", stats.booked], ["Earned this month", money(sum(mine(DATA.deals), "pay")), null, "good"]]),
    layout([panel("Do this next", steps([
      callBack >= 0 && [`Call back ${DATA.leads[callBack].name}`, DATA.leads[callBack].next, "Open", () => openLead(callBack)],
      demo && [`Run the demo with ${demo.name}`, demo.when, "Open", () => go("employee/demos")],
      launch && [`Follow up with ${launch.name}`, `On the launch list. Due ${launch.date}`, "Open", () => go("employee/pay")],
      [`Call your ${fresh} new leads`, "Next one up is ready", "Start", startCalling],
    ].filter(Boolean)))], [panel("Announcements", news(2)), panel("Team today", teamToday())])];
}

function startCalling() {
  const next = DATA.leads.findIndex((lead) => lead.owner === ME && lead.status === "New");
  openLead(next >= 0 ? next : state.lead);
}

const STATUSES = ["All", "New", "Call back", "Demo booked", "No answer", "Voicemail", "Not interested", "Wrong number", "Do not call"];
function leadTable() {
  const wanted = state.query.toLowerCase();
  const rows = DATA.leads.map((lead, index) => ({ lead, index }))
    .filter(({ lead }) => state.scope === "all" || lead.owner === ME)
    .filter(({ lead }) => state.status === "All" || lead.status === state.status)
    .filter(({ lead }) => `${lead.name} ${lead.person} ${lead.city} ${lead.phone}`.toLowerCase().includes(wanted));
  if (!rows.length) return h("p", { class: "empty" }, "No leads match. Clear the search or pick a different status.");
  return table(["Business", "Phone", "City", "Status", "Next step", "Closer"], rows.map(({ lead, index }) => row([
    h("button", { type: "button", class: "link strong", onclick: () => openLead(index) }, lead.name), lead.phone, lead.city,
    h("span", { class: lead.status === "Call back" ? "alert" : lead.status === "Demo booked" ? "good" : undefined }, lead.status), lead.next ?? "", lead.owner])));
}
function employeeLeads() {
  const slot = h("div", {}, leadTable());
  const redraw = () => slot.replaceChildren(leadTable());
  const pick = (label, id, options, value, onchange) => h("div", { class: "field" }, h("label", { for: id }, label), h("select", { id, onchange: (event) => { onchange(event.target.value); redraw(); } }, options.map(([key, text]) => h("option", { value: key, selected: key === value }, text))));
  const add = h("form", { class: "add", onsubmit: (event) => {
    event.preventDefault();
    const value = new FormData(event.target);
    DATA.leads.unshift({ name: value.get("name"), person: "", phone: value.get("phone"), city: value.get("city") || "City not set", zone: "America/Chicago", what: "Added by you", ig: "", owner: ME, status: "New", note: "" });
    state.adding = false; state.lead = 0; state.status = "All"; state.query = "";
    render(); toast("Lead added to the top of your list.");
  } }, [["name", "Business", true], ["phone", "Phone", true], ["city", "City", false]].map(([name, label, required]) => h("div", { class: "field" }, h("label", { for: `new-${name}` }, label), h("input", { id: `new-${name}`, name, required }))),
    h("button", { type: "submit", class: "primary" }, "Save lead"), button("Cancel", () => { state.adding = false; render(); }, "quiet"));
  return [heading("Call list", "Press a name to open it and call.", state.adding ? null : button("Add a lead", () => { state.adding = true; render(); document.getElementById("new-name").focus(); })),
    state.adding ? add : null,
    h("div", { class: "filters" },
      h("div", { class: "field grow" }, h("label", { for: "search" }, "Search"), h("input", { id: "search", type: "search", value: state.query, oninput: (event) => { state.query = event.target.value; redraw(); } })),
      pick("Whose leads", "scope", [["mine", "Mine"], ["all", "Everybody's"]], state.scope, (value) => { state.scope = value; }),
      pick("Status", "status", STATUSES.map((name) => [name, name]), state.status, (value) => { state.status = value; })),
    slot];
}

function mark(lead, status, next) {
  const stats = me();
  const before = { status: lead.status, next: lead.next, stats: { ...stats }, index: state.lead };
  lead.status = status; lead.next = next;
  stats.dials += 1;
  if (!["No answer", "Voicemail", "Wrong number"].includes(status)) stats.pickups += 1;
  const demo = { name: lead.name, closer: ME, when: next, note: lead.note || "No notes yet." };
  if (status === "Demo booked") { stats.booked += 1; stats.week += 1; DATA.demos.push(demo); }
  state.booking = false;
  const following = DATA.leads.findIndex((item) => item.owner === ME && item.status === "New");
  if (following >= 0) state.lead = following;
  render();
  toast(status === "Demo booked" ? `Demo booked with ${lead.name}. Posted to Discord.` : `${lead.name} marked ${status.toLowerCase()}.`, () => {
    lead.status = before.status; lead.next = before.next; Object.assign(stats, before.stats); state.lead = before.index;
    DATA.demos = DATA.demos.filter((item) => item !== demo);
  });
}

function employeeCall() {
  const lead = DATA.leads[state.lead];
  const hour = localHour(lead.zone);
  const outcome = (status) => button(status, () => mark(lead, status));
  const field = (id, label, options) => h("div", { class: "field" }, h("label", { for: id }, label), h("select", { id, name: id }, options.map((option) => h("option", {}, option))));
  const booking = h("form", { class: "add", onsubmit: (event) => { event.preventDefault(); const value = new FormData(event.target); mark(lead, "Demo booked", `${value.get("day")}, ${value.get("time")}`); } },
    field("day", "Day", ["Mon", "Tue", "Wed", "Thu", "Fri"]), field("time", "Their time", ["10:00 AM", "11:30 AM", "1:00 PM", "2:30 PM", "4:00 PM"]),
    h("button", { type: "submit", class: "primary" }, "Book demo"), button("Cancel", () => { state.booking = false; render(); }, "quiet"));
  return [h("a", { href: "#employee/leads", class: "back" }, "Back to call list"),
    layout([h("section", { class: "panel call" },
      h("h1", {}, lead.name), h("p", { class: "muted" }, lead.person ? `Ask for ${lead.person}` : "Ask for the owner"),
      h("p", { class: "phone" }, lead.phone),
      h("p", { class: hour < 9 || hour >= 19 ? "alert" : "muted" }, `It's ${localTime(lead.zone)} in ${lead.city}.${hour < 9 || hour >= 19 ? " Too early or late to call." : ""}`),
      button("Call", () => toast("The real one starts the call on your phone."), "primary big"),
      h("h2", {}, "How did it go?"),
      state.booking ? booking : h("div", { class: "outcomes" }, button("Booked a demo", () => { state.booking = true; render(); document.getElementById("day").focus(); }, "secondary strong"), outcome("Call back"), outcome("No answer"), outcome("Voicemail"), outcome("Not interested")),
      state.booking ? null : h("p", { class: "rare" }, button("Wrong number", () => mark(lead, "Wrong number"), "link"), button("Never call again", () => mark(lead, "Do not call"), "link")),
      h("label", { for: "note" }, "Notes"), h("textarea", { id: "note", rows: "4", oninput: (event) => { lead.note = event.target.value; } }, lead.note))],
    [panel("About them", facts([["What they do", lead.what], ["Instagram", lead.ig ? `@${lead.ig}` : "Not found yet"], ["Status", lead.status], ["Next step", lead.next ?? "None"]])),
      panel("What to say", h("ol", { class: "say" }, SCRIPTS.cold.lines.map(([, words]) => h("li", {}, words))))])];
}

const SCRIPTS = {
  cold: { name: "Cold call", goal: "Goal: book the 15 minute demo.", lines: [
    ["Open", "Hey, is this [name]? This is [you] with Setfy, I'll be quick cause I know you're probably between clients. Do people message you on Instagram asking about training?"],
    ["Ask", "How fast can you usually get back to them? What happens to the ones that come in while you're with a client?"],
    ["Explain", "That's what we fix. Setfy answers your Instagram DMs in seconds, talks to them like you would, and books them on your calendar."],
    ["Book", "Easiest way to get it is to see it on your own phone, takes 15 minutes. You free tomorrow at [time] or [time]?"]] },
  back: { name: "Comebacks", goal: "Answer in one line, then ask for the demo again.", lines: [
    ["I'm with a client", "My bad, I'll be quick another time. Is later today or tomorrow morning better?"],
    ["How'd you get my number?", "It's on your Google listing. I'm calling fitness coaches about their Instagram DMs."],
    ["How much is it?", "It's a setup fee plus a monthly, and I'll go over it on the demo."],
    ["I answer them myself", "Nice, what happens to the ones that come in at night or while you're training someone?"]] },
  demo: { name: "Demo", goal: "Goal: get a yes. They should talk most of it.", lines: [
    ["Questions", "How many people DM you in a normal week? Who answers them, and how fast? What's one client worth to you?"],
    ["Show them", "Grab your phone, open Instagram, and DM the word SETTER to @setfyai. Try to trip it up."],
    ["Price", "It's $500 to build it in your voice, your first month's free, then it's $100 a month. Then stop talking."]] },
};
function employeeScripts() {
  const script = SCRIPTS[state.script];
  return [heading("Scripts", script.goal),
    h("div", { class: "tabs" }, Object.entries(SCRIPTS).map(([key, { name }]) => h("button", { type: "button", "aria-pressed": String(key === state.script), onclick: () => { state.script = key; render(); } }, name))),
    h("dl", { class: "script" }, script.lines.map(([when, words]) => h("div", {}, h("dt", {}, when), h("dd", {}, words))))];
}
const employeeDemos = () => [heading("My demos", "Look at their Instagram before you get on."),
  table(["Coach", "When", "Notes"], mine(DATA.demos).map((demo) => row([demo.name, demo.when, demo.note])))];
function employeePay() {
  const deals = mine(DATA.deals);
  const paid = deals.filter((deal) => deal.pay);
  return [heading("My pay", "You get $250 for every coach who pays."),
    numbers([["Earned this month", money(sum(paid, "pay")), null, "good"], ["Coaches who paid", paid.length], ["On your launch list", deals.length - paid.length]]),
    panel("Your coaches", table(["Coach", "Status", "Your pay", "Date"], deals.map((deal) => row([deal.name, deal.stage, deal.pay ? h("span", { class: "good" }, money(deal.pay)) : "Not yet", deal.pay ? (deal.sent ? `Sent ${deal.sent}` : "Sending soon") : `Follow up ${deal.date}`]))))];
}
const employeeBoard = () => [heading("Leaderboard", "Demos booked this week."),
  table(["Closer", "Demos this week", "Demos today", "Dials today"], [...DATA.team].sort((a, b) => b.week - a.week).map((person, place) => row([`${place + 1}. ${person.name}`, String(person.week), String(person.booked), String(person.dials)])))];
const employeeNews = () => [heading("Announcements", null, button("Open Discord", () => toast("The real one opens the SetfyAI server."))), panel(null, news(9))];

/* Client */
const chatLabel = { needs: "Needs you", booked: "Booked", talking: "Setfy is replying", yours: "You're replying" };
const openChat = (index) => { state.chat = index; if (location.hash === "#client/chats") render(); else go("client/chats"); };
const needing = () => DATA.client.chats.map((chat, index) => ({ chat, index })).filter(({ chat }) => chat.state === "needs");
const callTable = () => table(["Lead", "When", "Why they reached out"], DATA.client.calls.map((call) => row([call.lead, call.when, call.why])));
function clientHome() {
  const { client } = DATA;
  const waiting = needing();
  return [heading("Overview", "Your last 30 days."),
    numbers([["Calls booked", client.booked, null, "good"], ["New leads", client.leads], ["Usual reply time", client.reply]]),
    layout([waiting.length ? h("section", { class: "panel needs" }, h("h2", {}, `${waiting.length} ${waiting.length === 1 ? "chat needs" : "chats need"} you`), steps(waiting.map(({ chat, index }) => [`@${chat.who}`, chat.why, "Open chat", () => openChat(index)]))) : panel("Nothing needs you right now", h("p", { class: "muted" }, "Setfy is handling every chat.")),
      panel("Next calls", callTable())],
    [panel("Your guarantee", h("p", {}, h("strong", {}, `${client.booked} of ${client.goal} calls`), `, day ${client.day} of 30`), h("progress", { max: String(client.goal), value: String(client.booked), "aria-label": "Calls booked" }), h("p", { class: "muted small" }, `If we book fewer than ${client.goal} by day 30, your next month is free.`)),
      panel("Where leads are", facts(client.funnel))])];
}
function clientChats() {
  const { chats } = DATA.client;
  const chat = chats[state.chat];
  const from = { lead: `@${chat.who}`, bot: "Setfy", note: null };
  const yours = chat.state === "yours";
  return [heading("Chats"), h("div", { class: "inbox" },
    h("ul", { class: "people", "aria-label": "Chats" }, chats.map((item, index) => h("li", {}, h("button", { type: "button", "aria-current": index === state.chat ? "true" : undefined, onclick: () => { openChat(index); document.querySelector(".thread").scrollIntoView({ block: "nearest" }); } },
      h("strong", {}, `@${item.who}`), h("span", { class: item.state === "needs" ? "alert" : "muted" }, chatLabel[item.state]), h("span", { class: "muted small" }, item.when))))),
    h("section", { class: "panel thread" }, h("header", {}, h("div", {}, h("h2", {}, `@${chat.who}`), h("p", { class: "muted" }, chat.why)),
      button(yours ? "Let Setfy reply" : "Reply myself", () => { chat.state = yours ? "talking" : "yours"; chat.why = yours ? "Setfy is answering again" : "Setfy won't reply here until you hand it back"; render(); })),
      h("ol", { class: "messages" }, chat.messages.map(([who, text]) => h("li", { "data-from": who }, from[who] ? h("span", { class: "small" }, from[who]) : null, h("p", {}, text))))))];
}
const clientCalls = () => [heading("Booked calls", "These are on your calendar too."), callTable()];
const clientPlan = () => [heading("My plan"), panel(null, facts([["Setup", "$500, paid, yours to keep"], ["First month", "Free"], ["Monthly price", "$100, keeps your setter running"], ["Next payment", "Jan 6"], ["Contract", "Month to month, cancel anytime"]])), h("p", {}, "Need something changed? Email hello@setfyai.com.")];

/* Owner */
const closerTable = () => table(["Closer", "Dials today", "Pickups", "Demos today", "Demos this week"], DATA.team.map((person) => row([person.name, ...["dials", "pickups", "booked", "week"].map((key) => String(person[key]))])));
const launchList = () => DATA.deals.filter((deal) => deal.stage === "Launch list");
const openClient = (client) => client.name === "Reyes Training" ? go("client/home") : toast("Only Reyes Training opens in this mockup.");
function ownerHome() {
  const live = DATA.clients.filter((client) => client.state === "Live").length;
  const waiting = DATA.clients.filter((client) => client.needs);
  const owed = DATA.deals.filter((deal) => deal.pay && !deal.sent);
  return [heading("Overview", new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })),
    numbers([["Coming in monthly", money(live * 100), null, "good"], ["Live clients", live], ["Demos booked today", sum(DATA.team, "booked")], ["Launch list", launchList().length]]),
    layout([h("section", { class: "panel needs" }, h("h2", {}, "Check on these"), steps([
      ...waiting.map((client) => [client.name, client.state === "Live" ? `${client.needs} chats waiting on the coach` : client.day, "Open", () => client.state === "Live" ? openClient(client) : go("owner/clients")]),
      ...owed.map((deal) => [`Pay ${deal.closer} ${money(deal.pay)}`, `For ${deal.name}`, "Open", () => go("owner/pay")])])),
      panel("Closers", closerTable())],
    [panel("Launch list", h("ul", { class: "news" }, launchList().map((deal) => h("li", {}, h("strong", {}, deal.name), h("p", { class: "muted small" }, `${deal.closer} follows up ${deal.date}`))))), panel("Announcements", news(1))])];
}
const ownerClients = () => [heading("Clients", "Press a name to see what that coach sees."),
  table(["Client", "Status", "Calls booked", "Where they're at", "Closed by"], DATA.clients.map((client) => row([h("button", { type: "button", class: "link strong", onclick: () => openClient(client) }, client.name), client.state, client.booked, client.day, client.closer])))];
const ownerLaunch = () => [heading("Launch list", "Coaches who said yes and are waiting to start."), table(["Coach", "Closer", "Follow up"], launchList().map((deal) => row([deal.name, deal.closer, deal.date])))];
const ownerClosers = () => [heading("Closers", null, button("Invite a closer", () => toast("The real one emails them a link to make their login."))), closerTable()];
function ownerPay() {
  const paid = DATA.deals.filter((deal) => deal.pay);
  return [heading("Pay", "$250 to the closer for every coach who pays."),
    numbers([["Owed now", money(sum(paid.filter((deal) => !deal.sent), "pay"))], ["Already sent", money(sum(paid.filter((deal) => deal.sent), "pay"))]]),
    table(["Closer", "For", "Amount", "Status"], paid.map((deal) => row([deal.closer, deal.name, money(deal.pay), deal.sent ? `Sent ${deal.sent}` : button("Mark as sent", () => { deal.sent = "today"; render(); toast(`${deal.closer}'s ${money(deal.pay)} marked as sent.`, () => { delete deal.sent; }); })])))];
}
const ownerNews = () => [heading("Announcements", "Closers see these on their overview."),
  h("form", { class: "panel", onsubmit: (event) => { event.preventDefault(); const text = new FormData(event.target).get("text").trim(); if (!text) return; DATA.announcements.unshift({ from: "Rylee", when: "Just now", text }); render(); toast("Posted here and in Discord."); } },
    h("label", { for: "text" }, "New announcement"), h("textarea", { id: "text", name: "text", rows: "3", required: true }), h("button", { type: "submit", class: "primary" }, "Post")), panel(null, news(9))];

const PAGES = {
  client: { home: clientHome, chats: clientChats, calls: clientCalls, plan: clientPlan },
  employee: { home: employeeHome, leads: employeeLeads, call: employeeCall, demos: employeeDemos, pay: employeePay, scripts: employeeScripts, board: employeeBoard, news: employeeNews },
  owner: { home: ownerHome, clients: ownerClients, launch: ownerLaunch, closers: ownerClosers, pay: ownerPay, news: ownerNews },
};

function shell(role, page, body) {
  const view = VIEWS[role];
  const current = page === "call" ? "leads" : page;
  const count = role === "client" ? needing().length : 0;
  return h("div", { class: "shell" },
    h("div", { class: "rail", "data-open": String(state.menu) },
      h("div", { class: "rail-top" }, h("a", { href: `#${role}/home`, "aria-label": "Setfy overview" }, h("img", { src: "logo.png", alt: "Setfy" })),
        h("button", { type: "button", class: "menu", "aria-expanded": String(state.menu), onclick: () => { state.menu = !state.menu; render(); } }, state.menu ? "Close" : "Menu")),
      h("div", { class: "rail-body" },
        h("p", { class: "who" }, h("strong", {}, view.who), h("span", {}, view.role)),
        view.action ? button(view.action[0], startCalling, "start") : null,
        h("nav", { "aria-label": "Main" }, view.groups.map(([name, items]) => [name ? h("p", { class: "group" }, name) : null,
          h("ul", {}, items.map(([key, label, glyph]) => h("li", {}, h("a", { href: `#${role}/${key}`, "aria-current": key === current ? "page" : undefined }, icon(glyph), label, key === "chats" && count ? h("span", { class: "count", "aria-label": `${count} need you` }, String(count)) : null))))])),
        h("div", { class: "rail-foot" },
          role === "employee" ? button("Open Discord", () => toast("The real one opens the SetfyAI server.")) : null,
          themeButton(), h("a", { href: role === "client" ? "#" : "#employee" }, "Log out"),
          role === "employee" ? h("button", { type: "button", class: "version", onclick: () => go("owner") }, "Setfy 1.0") : h("span", { class: "version" }, "Setfy 1.0")))),
    h("main", { class: "page" }, body));
}

function render() {
  const [role, page] = location.hash.slice(1).split("/");
  const view = PAGES[role]?.[page];
  if (view) app.replaceChildren(shell(role, page, view().filter(Boolean)));
  else app.replaceChildren(role === "employee" ? employeeLogin() : role === "owner" ? ownerLogin() : clientLogin());
}
window.addEventListener("hashchange", () => { state.booking = false; state.adding = false; state.menu = false; toastBox.classList.remove("show"); render(); window.scrollTo(0, 0); });
render();
