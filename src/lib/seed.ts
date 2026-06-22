import type { Claim, Source } from "./types";
import { MAP_DEFAULTS } from "./config";

// A believable, pre-analyzed rumor map so Signal feels alive the moment it loads.
// All coordinates are real-world positions geocoded from actual addresses.

const { zip, place } = MAP_DEFAULTS;

function isoMinutesAgo(min: number): string {
  return new Date(Date.now() - min * 60_000).toISOString();
}

let n = 0;
function makeId(): string {
  n += 1;
  return `seed_${n.toString().padStart(2, "0")}`;
}

interface SeedInput {
  text: string;
  neighborhood: string;
  /** Real-world [lat, lng] — geocoded from the actual address. */
  coords: [number, number];
  minutesAgo: number;
  upvotes: number;
  label: Claim["status"];
  confidence: number;
  summary: string;
  action: string;
  reasoning: { title: string; detail: string }[];
  sources: Source[];
}

function build(input: SeedInput): Claim {
  const [lat, lng] = input.coords;
  const label = input.label;
  const verdict =
    label === "Pending"
      ? null
      : {
          label,
          confidence: input.confidence,
          summary: input.summary,
          action: input.action,
          reasoning: input.reasoning,
          sources: input.sources,
          analyzedAt: isoMinutesAgo(input.minutesAgo - 1),
          model: "seed",
          demo: true,
        };
  return {
    id: makeId(),
    text: input.text,
    lat,
    lng,
    zip,
    place,
    neighborhood: input.neighborhood,
    submittedAt: isoMinutesAgo(input.minutesAgo),
    sessionId: "seed",
    upvotes: input.upvotes,
    status: label,
    verdict,
  };
}

export function seedClaims(): Claim[] {
  n = 0;
  return [
    // ── Worcester ────────────────────────────────────────────────────────
    build({
      text: "The tap water at Doherty Memorial High is contaminated and unsafe to drink.",
      neighborhood: "Doherty Memorial High — Worcester",
      coords: [42.2685, -71.8202], // 299 Highland St — Nominatim confirmed
      minutesAgo: 38,
      upvotes: 64,
      label: "False",
      confidence: 91,
      summary:
        "No. Worcester's public water utility and the school district both confirmed the water passed all recent safety tests. The rumor started from a photo of routine pipe maintenance in a hallway.",
      action: "The water is safe to drink. You can let other parents know this rumor is false — share the official school notice if it helps.",
      reasoning: [
        {
          title: "Checked the Worcester Public Schools notice",
          detail:
            "The district posted a same-day notice saying water testing was routine and results were within safe limits.",
        },
        {
          title: "Cross-checked the DCR/Worcester water utility",
          detail:
            "The utility's latest quality report for this zip code shows no contamination advisories.",
        },
        {
          title: "Traced the original photo",
          detail:
            "The viral image showed scheduled pipe maintenance, not a contamination event.",
        },
      ],
      sources: [
        {
          title: "Worcester Public Schools — facilities notice",
          url: "https://www.worcesterschools.net/notices/water-testing",
          publisher: "Worcester Public Schools",
          credibility: "high",
          stance: "refutes",
        },
        {
          title: "Quarterly water quality report",
          url: "https://www.worcesterma.gov/water-quality",
          publisher: "City of Worcester — DPW",
          credibility: "high",
          stance: "refutes",
        },
      ],
    }),
    build({
      text: "ICE agents are doing checks at the Greendale Mall on Plantation Street this afternoon.",
      neighborhood: "Greendale Mall — Worcester",
      coords: [42.2952, -71.8047], // 1 West Boylston Dr, Worcester — Nominatim confirmed
      minutesAgo: 22,
      upvotes: 118,
      label: "Unverified",
      confidence: 41,
      summary:
        "We could not confirm this. No official agency, news outlet, or verified account has reported enforcement activity at that location today. Treat it as unconfirmed until an official source says otherwise.",
      action: "Don't share this as fact. If you need to visit the mall, go with what you know — Signal will update this if an official report comes in.",
      reasoning: [
        {
          title: "Searched for any official statement",
          detail:
            "No federal, state, or local agency has posted about activity at Greendale Mall.",
        },
        {
          title: "Checked MassLive and Telegram & Gazette",
          detail:
            "No verified local outlet has reported enforcement at this location today.",
        },
        {
          title: "Flagged insufficient evidence",
          detail:
            "Because no credible source confirms or denies it, Signal will not guess. This stays Unverified.",
        },
      ],
      sources: [
        {
          title: "Telegram & Gazette — live updates (no related report found)",
          url: "https://www.telegram.com/news/worcester",
          publisher: "Telegram & Gazette",
          credibility: "medium",
          stance: "context",
        },
      ],
    }),
    build({
      text: "The Mustard Seed shelter on Chatham Street closed permanently last week.",
      neighborhood: "Chatham Street — Worcester",
      coords: [42.2623, -71.8065], // Chatham St, Worcester — Nominatim confirmed
      minutesAgo: 95,
      upvotes: 47,
      label: "Misleading",
      confidence: 78,
      summary:
        "Partly true, but missing context. The Mustard Seed paused overnight beds for building repairs, but its daytime meal program and resource center remain fully open. It did not close permanently.",
      action: "Daytime meals and resources are still open — go as normal. If you need overnight shelter, contact Worcester's emergency housing line for temporary alternatives.",
      reasoning: [
        {
          title: "Read the Mustard Seed's own announcement",
          detail:
            "The nonprofit confirmed overnight intake is paused for about six weeks of repairs.",
        },
        {
          title: "Confirmed daytime services continue",
          detail:
            "Meals, case management, and the resource center remain open during the day.",
        },
      ],
      sources: [
        {
          title: "Mustard Seed — service update",
          url: "https://www.mustardseedworcester.org/updates",
          publisher: "Mustard Seed",
          credibility: "high",
          stance: "context",
        },
        {
          title: "Worcester City — social services directory",
          url: "https://www.worcesterma.gov/social-services/shelter",
          publisher: "City of Worcester",
          credibility: "high",
          stance: "context",
        },
      ],
    }),
    build({
      text: "There was a shooting near Elm Park this morning.",
      neighborhood: "Elm Park — Worcester",
      coords: [42.2682, -71.8162], // Elm Park, Worcester — Nominatim confirmed
      minutesAgo: 14,
      upvotes: 203,
      label: "False",
      confidence: 88,
      summary:
        "No shooting occurred. Worcester Police logs and local news show no incident at or near Elm Park this morning. The rumor appears to have spread from a car backfiring on Institute Road.",
      action: "Elm Park is safe. No need to avoid the area — share this correction if others are worried.",
      reasoning: [
        {
          title: "Checked the Worcester Police public log",
          detail:
            "No firearm-related incident is logged for the Elm Park area this morning.",
        },
        {
          title: "Searched MassLive and WCVB",
          detail:
            "No outlet has reported a shooting at or near Elm Park today.",
        },
      ],
      sources: [
        {
          title: "Worcester Police — daily incident log",
          url: "https://www.worcesterma.gov/police/incidents",
          publisher: "Worcester Police Department",
          credibility: "high",
          stance: "refutes",
        },
      ],
    }),
    build({
      text: "School is canceled tomorrow because of the storm — Worcester Public Schools.",
      neighborhood: "Worcester Public Schools — Citywide",
      coords: [42.2630, -71.8062], // 20 Irving St, Worcester — Nominatim confirmed
      minutesAgo: 9,
      upvotes: 156,
      label: "Misleading",
      confidence: 72,
      summary:
        "Not a full cancellation. Worcester Public Schools announced a two-hour delayed start tomorrow due to weather, not a full cancellation. Buses run on the delayed schedule.",
      action: "Plan for a two-hour later drop-off tomorrow. Buses run on the delay schedule — check the district site for your stop's updated time.",
      reasoning: [
        {
          title: "Read the district's weather notice",
          detail:
            "The district announced a delayed opening, not a closure, for tomorrow.",
        },
        {
          title: "Checked WRTA transportation updates",
          detail:
            "Bus routes serving schools are shifted to match the two-hour delay.",
        },
      ],
      sources: [
        {
          title: "Worcester Public Schools — weather advisory",
          url: "https://www.worcesterschools.net/weather",
          publisher: "Worcester Public Schools",
          credibility: "high",
          stance: "context",
        },
      ],
    }),
    build({
      text: "The WRTA Route 28 bus is being eliminated next month.",
      neighborhood: "Shrewsbury Street — Worcester",
      coords: [42.2690, -71.7815], // Shrewsbury Street, Worcester — Nominatim confirmed
      minutesAgo: 240,
      upvotes: 28,
      label: "Verified",
      confidence: 84,
      summary:
        "Mostly true. WRTA confirmed a schedule change next month. Route 28 is not eliminated, but the stop at Shrewsbury Street and Grafton Street moves one block east rather than disappearing.",
      action: "Note the new stop location one block east on Grafton Street. Update your routine before the change takes effect next month.",
      reasoning: [
        {
          title: "Checked the WRTA service change page",
          detail:
            "A planned schedule change for next month is published with updated route maps.",
        },
        {
          title: "Confirmed the stop relocation",
          detail:
            "The stop is relocating one block east, not being removed. Riders should note the new corner.",
        },
      ],
      sources: [
        {
          title: "WRTA — upcoming service changes",
          url: "https://www.therta.com/routes/changes",
          publisher: "Worcester Regional Transit Authority",
          credibility: "high",
          stance: "supports",
        },
      ],
    }),
    build({
      text: "Someone is putting fentanyl on shopping cart handles at the Price Chopper on Lincoln Street.",
      neighborhood: "Lincoln Street — Worcester",
      coords: [42.2827, -71.7923], // Lincoln Street, Worcester — Nominatim confirmed
      minutesAgo: 310,
      upvotes: 71,
      label: "False",
      confidence: 93,
      summary:
        "This is a recurring national hoax. Health experts and Massachusetts poison control both confirm you cannot be poisoned by touching a surface this way, and Worcester Police reported no such incidents.",
      action: "Shop normally — there's no risk from touching cart handles. If you see this shared online, feel free to correct it using the official Poison Control link below.",
      reasoning: [
        {
          title: "Checked the medical consensus",
          detail:
            "Toxicology experts and MA Poison Control agree casual skin contact cannot cause overdose.",
        },
        {
          title: "Checked Worcester Police incident reports",
          detail:
            "No reports match this claim at the named store.",
        },
      ],
      sources: [
        {
          title: "MA Poison Control — surface contact guidance",
          url: "https://www.maripoisoncenter.com/fentanyl",
          publisher: "Massachusetts Poison Control",
          credibility: "high",
          stance: "refutes",
        },
        {
          title: "Fact-check of the cart-handle hoax",
          url: "https://www.snopes.com/fact-check/fentanyl-shopping-cart",
          publisher: "Snopes",
          credibility: "high",
          stance: "refutes",
        },
      ],
    }),
    build({
      text: "Rent assistance applications close this Friday for Worcester County.",
      neighborhood: "Worcester — Citywide",
      coords: [42.2625, -71.8019], // 455 Main St (City Hall), Worcester — Nominatim confirmed
      minutesAgo: 80,
      upvotes: 142,
      label: "Verified",
      confidence: 92,
      summary:
        "True. The Worcester County emergency rental assistance program is accepting applications through this Friday at 5pm. Applications can be submitted online or at the City Hall annex.",
      action: "Apply before Friday at 5pm — online or in person at City Hall annex. Don't wait; the deadline is firm.",
      reasoning: [
        {
          title: "Checked the official program page",
          detail:
            "The county program page lists Friday at 5pm as the deadline.",
        },
        {
          title: "Confirmed how to apply",
          detail:
            "Online and in-person options are both listed and open.",
        },
      ],
      sources: [
        {
          title: "Worcester County — emergency rental assistance",
          url: "https://www.worcesterma.gov/housing/rental-assistance",
          publisher: "City of Worcester — Housing",
          credibility: "high",
          stance: "supports",
        },
      ],
    }),

    // ── Shrewsbury ───────────────────────────────────────────────────────
    build({
      text: "Free flu and COVID shots are available at the Shrewsbury Public Library this Saturday.",
      neighborhood: "Shrewsbury Public Library — Shrewsbury",
      coords: [42.2970, -71.7127], // 609 Main St, Shrewsbury — Nominatim confirmed
      minutesAgo: 168,
      upvotes: 39,
      label: "Verified",
      confidence: 95,
      summary:
        "True. The Shrewsbury Board of Health has a confirmed free vaccination clinic at the public library this Saturday from 10am to 2pm. No appointment or ID required.",
      action: "Head to the Shrewsbury Public Library Saturday between 10am and 2pm — no appointment needed. Bring anyone in your household who wants a flu or COVID shot.",
      reasoning: [
        {
          title: "Confirmed on the Board of Health calendar",
          detail:
            "The clinic is listed on the official Shrewsbury Board of Health events page for this Saturday.",
        },
        {
          title: "Verified the library is the host site",
          detail:
            "The Shrewsbury Public Library's events page lists the same clinic with the same time window.",
        },
      ],
      sources: [
        {
          title: "Shrewsbury Board of Health — vaccine clinic",
          url: "https://www.shrewsbury-ma.gov/board-of-health/vaccine-clinic",
          publisher: "Town of Shrewsbury — Board of Health",
          credibility: "high",
          stance: "supports",
        },
        {
          title: "Shrewsbury Public Library — events",
          url: "https://www.shrewsburypl.org/events",
          publisher: "Shrewsbury Public Library",
          credibility: "high",
          stance: "supports",
        },
      ],
    }),
    build({
      text: "The footbridge at Lake Quinsigamond State Park is closed because it's structurally unsafe.",
      neighborhood: "Lake Quinsigamond State Park — Shrewsbury",
      coords: [42.2734, -71.7553], // Lake Quinsigamond — Nominatim confirmed
      minutesAgo: 420,
      upvotes: 19,
      label: "Verified",
      confidence: 89,
      summary:
        "True. DCR closed the footbridge after an inspection found it needs structural repairs. A detour is posted along the main trail and repairs are scheduled for this fall.",
      action: "Use the detour trail posted on-site. The main park is fully open — just avoid the footbridge until DCR completes repairs this fall.",
      reasoning: [
        {
          title: "Confirmed the DCR closure notice",
          detail:
            "DCR posted the closure with an inspection summary on its facilities page.",
        },
      ],
      sources: [
        {
          title: "DCR — park closure notice",
          url: "https://www.mass.gov/dcr/closures",
          publisher: "MA Dept. of Conservation & Recreation",
          credibility: "high",
          stance: "supports",
        },
      ],
    }),
    build({
      text: "A coyote attacked a child at the Shrewsbury Town Common yesterday evening.",
      neighborhood: "Shrewsbury Town Common — Shrewsbury",
      coords: [42.2971, -71.7140], // Shrewsbury Town Common — Nominatim confirmed
      minutesAgo: 175,
      upvotes: 57,
      label: "Unverified",
      confidence: 44,
      summary:
        "We could not confirm an injury. Shrewsbury Animal Control has logged coyote sightings near the Common, but there is no verified report of a bite. Keep distance from wildlife and report sightings to the town.",
      action: "Keep children and pets close if visiting the Common. Report any sightings to Shrewsbury Animal Control — don't wait for official confirmation to take basic precautions.",
      reasoning: [
        {
          title: "Checked Shrewsbury Animal Control reports",
          detail:
            "Sightings near the Common are logged, but no bite incident is recorded.",
        },
        {
          title: "Found no news or official confirmation",
          detail:
            "No outlet or official source confirms an injury occurred.",
        },
      ],
      sources: [
        {
          title: "Shrewsbury Animal Control — sighting log",
          url: "https://www.shrewsbury-ma.gov/animal-control",
          publisher: "Town of Shrewsbury — Animal Control",
          credibility: "high",
          stance: "context",
        },
      ],
    }),
    build({
      text: "The community fridge on Main Street in Shrewsbury is being shut down by the health department.",
      neighborhood: "Main Street — Shrewsbury",
      coords: [42.2958, -71.7148], // Main Street, Shrewsbury — near town common
      minutesAgo: 540,
      upvotes: 33,
      label: "Misleading",
      confidence: 69,
      summary:
        "Misleading. The Shrewsbury Board of Health asked the fridge organizers to add a cleaning log and thermometer. It is not being shut down as long as those steps are met.",
      action: "The fridge is staying open. Continue using it as normal — organizers are adding the required cleaning log to keep it compliant.",
      reasoning: [
        {
          title: "Read the Board of Health guidance letter",
          detail:
            "The notice requested food-safety steps, not closure.",
        },
        {
          title: "Confirmed with the volunteer organizers",
          detail:
            "Organizers said they are adding the requested log and the fridge will stay open.",
        },
      ],
      sources: [
        {
          title: "Shrewsbury Board of Health — food safety guidance",
          url: "https://www.shrewsbury-ma.gov/board-of-health/community-fridge",
          publisher: "Town of Shrewsbury — Board of Health",
          credibility: "high",
          stance: "context",
        },
      ],
    }),
    build({
      text: "Route 9 between Shrewsbury and Worcester is completely closed due to a water main break.",
      neighborhood: "Route 9 Corridor — Shrewsbury/Worcester",
      coords: [42.2820, -71.7490], // Route 9, Shrewsbury center — east of Worcester line
      minutesAgo: 6,
      upvotes: 88,
      label: "Misleading",
      confidence: 74,
      summary:
        "Partly true. A water main break on Route 9 near the Shrewsbury-Worcester line caused lane restrictions, but the road is not fully closed. Expect significant delays; use Route 20 as an alternate.",
      action: "Take Route 20 if you're heading between Shrewsbury and Worcester right now. One lane is open on Route 9, but expect significant slowdowns until repairs finish.",
      reasoning: [
        {
          title: "Checked MassDOT traffic alerts",
          detail:
            "MassDOT confirms a water main break causing lane restrictions, not a full closure.",
        },
        {
          title: "Checked Worcester DPW",
          detail:
            "Repair crews are on site; one lane in each direction is open.",
        },
      ],
      sources: [
        {
          title: "MassDOT — real-time traffic alerts",
          url: "https://www.mass.gov/massdot/traffic",
          publisher: "MassDOT",
          credibility: "high",
          stance: "context",
        },
      ],
    }),

    // ── Boston ───────────────────────────────────────────────────────────
    build({
      text: "Boston Public Schools canceled tomorrow due to the blizzard.",
      neighborhood: "Boston Public Schools — Boston",
      coords: [42.3302, -71.0836], // 2300 Washington St, Roxbury — Nominatim confirmed
      minutesAgo: 11,
      upvotes: 341,
      label: "Misleading",
      confidence: 77,
      summary:
        "Not a full cancellation yet. BPS issued an early release for today, and a decision on tomorrow will be announced by 5am. As of now, tomorrow is NOT officially canceled.",
      action: "Check the BPS website or your school's alerts at 5am tomorrow — that's when the superintendent will announce whether school is canceled or delayed.",
      reasoning: [
        {
          title: "Read the BPS weather advisory",
          detail:
            "BPS announced early release today and said tomorrow's decision is pending NWS forecast updates.",
        },
        {
          title: "Checked the NWS Boston forecast",
          detail:
            "The storm track is still uncertain; an announcement is expected by 5am from the Superintendent.",
        },
      ],
      sources: [
        {
          title: "Boston Public Schools — weather updates",
          url: "https://www.bostonpublicschools.org/weather",
          publisher: "Boston Public Schools",
          credibility: "high",
          stance: "context",
        },
        {
          title: "NWS Boston — winter storm watch",
          url: "https://forecast.weather.gov/MapClick.php?CityName=Boston&state=MA",
          publisher: "National Weather Service — Boston",
          credibility: "high",
          stance: "context",
        },
      ],
    }),
    build({
      text: "There was a shooting near Fenway Park last night — stay away from the area.",
      neighborhood: "Fenway-Kenmore — Boston",
      coords: [42.3465, -71.0971], // Fenway Park — Nominatim confirmed
      minutesAgo: 28,
      upvotes: 214,
      label: "False",
      confidence: 89,
      summary:
        "No shooting occurred near Fenway Park last night. Boston Police logs and local news show no incident in the Fenway-Kenmore area. The rumor appears to have spread from a loud fireworks display after a concert.",
      action: "The Fenway area is safe. No need to avoid it — share the correction with anyone who's worried.",
      reasoning: [
        {
          title: "Checked the Boston Police public log",
          detail:
            "No firearm-related incident is logged for the Fenway-Kenmore area last night.",
        },
        {
          title: "Searched WBUR and Boston.com",
          detail:
            "No outlet has reported a shooting near Fenway Park.",
        },
      ],
      sources: [
        {
          title: "Boston Police — public incident log",
          url: "https://www.boston.gov/departments/police/crime-analytics",
          publisher: "Boston Police Department",
          credibility: "high",
          stance: "refutes",
        },
      ],
    }),
    build({
      text: "Free back-to-school backpacks and supplies at Roxbury Community Center this Saturday.",
      neighborhood: "Roxbury — Boston",
      coords: [42.3290, -71.0957], // Roxbury Community Center, Boston — Nominatim confirmed
      minutesAgo: 200,
      upvotes: 51,
      label: "Verified",
      confidence: 90,
      summary:
        "True. A back-to-school giveaway is confirmed at the Roxbury Community Center this Saturday morning while supplies last. Open to all neighborhood families — no registration required.",
      action: "Go to the Roxbury Community Center Saturday morning — no registration needed. Arrive early; supplies are limited.",
      reasoning: [
        {
          title: "Confirmed on the City of Boston events calendar",
          detail:
            "The giveaway is listed on Boston.gov's neighborhood events page.",
        },
        {
          title: "Verified with the community center directly",
          detail:
            "Staff confirmed the event runs 9am–noon, while supplies last.",
        },
      ],
      sources: [
        {
          title: "City of Boston — neighborhood events",
          url: "https://www.boston.gov/departments/neighborhood-services/events",
          publisher: "City of Boston",
          credibility: "high",
          stance: "supports",
        },
      ],
    }),
  ];
}
