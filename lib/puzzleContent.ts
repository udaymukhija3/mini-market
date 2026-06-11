/**
 * Content library for the One Good Trade generator.
 *
 * Each scenario is a binary payoff market with a base rate and a pool of signal
 * templates. A signal template carries two phrasings — one for when the factor
 * points toward the event ("up") and one for against ("down") — plus the range
 * of diagnosticity (reliability) the generator may draw from. The natural
 * language is purely presentational; all of the math comes from the engine.
 */

export type SignalTemplate = {
  id: string;
  up: string;
  down: string;
  minReliability: number;
  maxReliability: number;
};

export type ScenarioTemplate = {
  id: string;
  assetName: string;
  /** Completes "Pays ₹100 if ___". */
  eventDescription: string;
  /** Prior P(event) before any signals. */
  baseRate: number;
  titles: [string, string, string];
  signals: SignalTemplate[];
};

export const SCENARIOS: ScenarioTemplate[] = [
  {
    id: "monsoon-coffee",
    assetName: "Monsoon Coffee",
    eventDescription: "monsoon demand runs high this season",
    baseRate: 0.5,
    titles: ["Wet Season", "Umbrella Trade", "Demand Spike"],
    signals: [
      {
        id: "umbrella",
        up: "Umbrella futures jumped this week.",
        down: "Umbrella futures slumped this week.",
        minReliability: 0.6,
        maxReliability: 0.8
      },
      {
        id: "footfall",
        up: "Café footfall is climbing.",
        down: "Café footfall fell about 20%.",
        minReliability: 0.6,
        maxReliability: 0.78
      },
      {
        id: "supply",
        up: "A supplier shortage looks likely.",
        down: "Suppliers are reporting a glut.",
        minReliability: 0.62,
        maxReliability: 0.82
      },
      {
        id: "forecast",
        up: "Long-range forecasts lean wet.",
        down: "Long-range forecasts lean dry.",
        minReliability: 0.58,
        maxReliability: 0.75
      },
      {
        id: "chatter",
        up: "Social chatter about rain is spiking.",
        down: "Almost no one is talking about rain.",
        minReliability: 0.55,
        maxReliability: 0.68
      },
      {
        id: "reservoir",
        up: "Reservoir levels are unusually low.",
        down: "Reservoirs are brimming.",
        minReliability: 0.6,
        maxReliability: 0.8
      }
    ]
  },
  {
    id: "derby-final",
    assetName: "Derby Final Ticket",
    eventDescription: "the home club reaches the final",
    baseRate: 0.45,
    titles: ["Cup Run", "Home Tie", "Final Push"],
    signals: [
      {
        id: "form",
        up: "The club won its last four matches.",
        down: "The club is on a losing streak.",
        minReliability: 0.62,
        maxReliability: 0.82
      },
      {
        id: "injuries",
        up: "Key rivals are nursing injuries.",
        down: "Their own striker just got injured.",
        minReliability: 0.6,
        maxReliability: 0.8
      },
      {
        id: "odds",
        up: "Bookmakers shortened their odds.",
        down: "Bookmakers drifted their odds.",
        minReliability: 0.65,
        maxReliability: 0.85
      },
      {
        id: "presser",
        up: "The manager sounded confident in the presser.",
        down: "The manager played down their chances.",
        minReliability: 0.54,
        maxReliability: 0.66
      },
      {
        id: "draw",
        up: "They avoided a tough away draw.",
        down: "They drew the hardest away tie.",
        minReliability: 0.6,
        maxReliability: 0.78
      }
    ]
  },
  {
    id: "chip-launch",
    assetName: "Chip Launch",
    eventDescription: "the new chip ships on schedule",
    baseRate: 0.5,
    titles: ["Tape Out", "Yield Watch", "Ship Date"],
    signals: [
      {
        id: "yields",
        up: "Fab yields beat the internal target.",
        down: "Fab yields missed badly.",
        minReliability: 0.65,
        maxReliability: 0.85
      },
      {
        id: "hiring",
        up: "The team is hiring aggressively.",
        down: "Several key engineers just left.",
        minReliability: 0.56,
        maxReliability: 0.7
      },
      {
        id: "substrate",
        up: "Substrate supply looks secure.",
        down: "A substrate shortage is reported.",
        minReliability: 0.6,
        maxReliability: 0.8
      },
      {
        id: "leaks",
        up: "Leaks show working silicon.",
        down: "Leaks show the chip is still buggy.",
        minReliability: 0.62,
        maxReliability: 0.82
      },
      {
        id: "guidance",
        up: "The CEO reaffirmed the launch date.",
        down: "Guidance went quiet on timing.",
        minReliability: 0.6,
        maxReliability: 0.76
      }
    ]
  },
  {
    id: "festival-weather",
    assetName: "Festival Forecast",
    eventDescription: "the festival weekend stays dry",
    baseRate: 0.55,
    titles: ["Clear Skies", "Tarp Watch", "Dry Spell"],
    signals: [
      {
        id: "radar",
        up: "Radar shows clearing skies.",
        down: "A storm front is moving in.",
        minReliability: 0.65,
        maxReliability: 0.85
      },
      {
        id: "pressure",
        up: "Barometric pressure is rising.",
        down: "Pressure is dropping fast.",
        minReliability: 0.6,
        maxReliability: 0.8
      },
      {
        id: "history",
        up: "This weekend is historically dry here.",
        down: "This date is usually a washout.",
        minReliability: 0.55,
        maxReliability: 0.68
      },
      {
        id: "models",
        up: "Most weather models agree on dry.",
        down: "The models disagree wildly.",
        minReliability: 0.62,
        maxReliability: 0.82
      },
      {
        id: "vendors",
        up: "Vendors aren't bothering to rent tarps.",
        down: "Vendors are stocking up on tarps.",
        minReliability: 0.58,
        maxReliability: 0.74
      }
    ]
  },
  {
    id: "indie-game",
    assetName: "Indie Launch",
    eventDescription: "the game clears 100k sales in week one",
    baseRate: 0.4,
    titles: ["Wishlist Watch", "Launch Window", "Chart Run"],
    signals: [
      {
        id: "wishlist",
        up: "Wishlists are spiking.",
        down: "Wishlists have flatlined.",
        minReliability: 0.62,
        maxReliability: 0.82
      },
      {
        id: "streamer",
        up: "A top streamer queued it up.",
        down: "Streamers passed on the demo.",
        minReliability: 0.6,
        maxReliability: 0.78
      },
      {
        id: "previews",
        up: "Preview coverage is glowing.",
        down: "Previews were lukewarm.",
        minReliability: 0.58,
        maxReliability: 0.75
      },
      {
        id: "price",
        up: "It's priced below comparable hits.",
        down: "It's priced above the genre norm.",
        minReliability: 0.55,
        maxReliability: 0.68
      },
      {
        id: "demo",
        up: "The demo topped the charts.",
        down: "The demo barely registered.",
        minReliability: 0.64,
        maxReliability: 0.84
      }
    ]
  },
  {
    id: "harvest-yield",
    assetName: "Harvest Yield",
    eventDescription: "the harvest beats expectations",
    baseRate: 0.5,
    titles: ["Field Report", "Yield Call", "Crop Watch"],
    signals: [
      {
        id: "rainfall",
        up: "Seasonal rainfall was close to ideal.",
        down: "Drought stressed the fields.",
        minReliability: 0.64,
        maxReliability: 0.84
      },
      {
        id: "pests",
        up: "Pest counts are unusually low.",
        down: "A pest outbreak hit the region.",
        minReliability: 0.6,
        maxReliability: 0.8
      },
      {
        id: "satellite",
        up: "Satellite greenness is above trend.",
        down: "Satellite data shows browning fields.",
        minReliability: 0.62,
        maxReliability: 0.82
      },
      {
        id: "scouts",
        up: "Field scouts report strong stands.",
        down: "Scouts report thin, patchy stands.",
        minReliability: 0.58,
        maxReliability: 0.76
      },
      {
        id: "futures",
        up: "Futures markets are bracing for a glut.",
        down: "Futures are pricing in scarcity.",
        minReliability: 0.56,
        maxReliability: 0.72
      }
    ]
  }
];
