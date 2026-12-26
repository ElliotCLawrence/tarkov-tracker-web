import { TarkovMapInfo } from "../types/tarkov";

export const MAP_SEED_DATA: TarkovMapInfo[] = [
  {
    id: "ground_zero",
    shortCode: "GZ",
    accentHex: "#5B9BD5",
    name: "Ground Zero",
    players: "10-12 PMCs",
    duration: "35 min",
    description:
      "Starter city-center map for early quests (First in Line, Shooting Cans, Burning Rubber, Saving the Mole) & Tour story chapter.",
    extractsSummary: "Nakatani Basement, Emercom Checkpoint, Mira Ave (Flare), Police Cordon V-Ex",
    bossSummary: "None (Starter Map)",
    wikiMapUrl: "https://escapefromtarkov.fandom.com/wiki/Map:Ground_Zero",
    tarkovDevMapUrl: "https://tarkov.dev/map/ground-zero",
    markers: [
      { title: "TerraGroup Scientist Office", details: "Saving the Mole (Hard Drive)", kind: "Quest" },
      { title: "Emercom Tent", details: "First in Line (Locate Emercom)", kind: "Quest" },
      { title: "Utyos & AGS Emplacements", details: "Shooting Cans", kind: "Quest" },
      { title: "Nakatani Basement Stairs", details: "PMC / Scav Extract", kind: "Extract" },
      { title: "Mira Ave (Flare)", details: "PMC Green Flare Extract", kind: "Extract" },
      { title: "Police Cordon V-Ex", details: "Paid Car Extract (Burning Rubber)", kind: "Extract" }
    ]
  },
  {
    id: "customs",
    shortCode: "CU",
    accentHex: "#C8A96E",
    name: "Customs",
    players: "10-12 PMCs",
    duration: "40 min",
    description:
      "Classic early-to-mid wipe map: Dorms, Construction, Fortress, and New Gas. Home to Checking, Chemical Pt.1, and Accidental Witness.",
    extractsSummary: "Crossroads, Trailer Park, ZB-1011, ZB-1012, Dorms V-Ex, RUAF Roadblock",
    bossSummary: "Reshala (Dorms / New Gas) & Partisan",
    wikiMapUrl: "https://escapefromtarkov.fandom.com/wiki/Map:Customs",
    tarkovDevMapUrl: "https://tarkov.dev/map/customs",
    markers: [
      { title: "Fuel Tanker (Pocket Watch)", details: "Checking (Needs Machinery Key)", kind: "Quest" },
      { title: "Dorms (Reshala Spawn)", details: "Marked Room 314 & Machinery Key in 205", kind: "Boss" },
      { title: "New Gas (Reshala Spawn)", details: "Boss Spawn & Scav Zone", kind: "Boss" },
      { title: "Dorms V-Ex", details: "Paid Vehicle Extract", kind: "Extract" },
      { title: "Crossroads / Trailer Park", details: "West Side PMC Extracts", kind: "Extract" },
      { title: "ZB-1011 / ZB-1012", details: "East Side PMC Extracts", kind: "Extract" }
    ]
  },
  {
    id: "woods",
    shortCode: "WD",
    accentHex: "#4EA874",
    name: "Woods",
    players: "10-14 PMCs",
    duration: "40 min",
    description:
      "Large forest map featuring Sawmill, USEC Camp, and the Downed Plane. Core to Introduction (Jaeger) & Falling Skies story chapter.",
    extractsSummary: "Outskirts, UN Roadblock, Northern UN Roadblock, ZB-014, Bridge V-Ex",
    bossSummary: "Shturman (Sawmill) & Partisan",
    wikiMapUrl: "https://escapefromtarkov.fandom.com/wiki/Map:Woods",
    tarkovDevMapUrl: "https://tarkov.dev/map/woods",
    markers: [
      { title: "Downed Plane & Jaeger's Camp", details: "Introduction (Jaeger) & Falling Skies", kind: "Quest" },
      { title: "Sawmill (Shturman)", details: "Boss Spawn & Stash", kind: "Boss" },
      { title: "Outskirts", details: "West PMC Extract", kind: "Extract" },
      { title: "UN Roadblock / RUAF", details: "East PMC Extract", kind: "Extract" },
      { title: "Bridge V-Ex", details: "Paid Vehicle Extract", kind: "Extract" }
    ]
  },
  {
    id: "factory",
    shortCode: "FA",
    accentHex: "#D9534F",
    name: "Factory",
    players: "5-6 PMCs",
    duration: "20 min",
    description: "Fast-paced CQB industrial map. Used for Postman Pat Pt.1, Chemical Pt.3, and Stirrup.",
    extractsSummary: "Gate 3 (Free), Gate 0 & Cellars (Factory Emergency Exit Key)",
    bossSummary: "Tagilla",
    wikiMapUrl: "https://escapefromtarkov.fandom.com/wiki/Map:Factory",
    tarkovDevMapUrl: "https://tarkov.dev/map/factory",
    markers: [
      { title: "Breach Room (3rd Floor)", details: "Chemical - Part 3 (Syringe)", kind: "Quest" },
      { title: "Messenger Body", details: "Postman Pat - Part 1", kind: "Quest" },
      { title: "Tagilla Patrol", details: "Factory Boss (Sledgehammer)", kind: "Boss" },
      { title: "Gate 3", details: "Main Free Extract", kind: "Extract" },
      { title: "Cellars / Gate 0", details: "Factory Emergency Exit Key Extracts", kind: "Extract" }
    ]
  },
  {
    id: "interchange",
    shortCode: "IC",
    accentHex: "#5B9BD5",
    name: "Interchange",
    players: "10-14 PMCs",
    duration: "40 min",
    description: "Massive shopping mall (ULTRA). Prime location for Gas Analyzers, GPUs, Salewas, and Food.",
    extractsSummary: "Emercom Checkpoint, Railway Exfil, Power Station V-Ex, Saferoom #11SR",
    bossSummary: "Killa",
    wikiMapUrl: "https://escapefromtarkov.fandom.com/wiki/Map:Interchange",
    tarkovDevMapUrl: "https://tarkov.dev/map/interchange",
    markers: [
      { title: "Central Mall (Killa)", details: "Boss Spawn & Techlight / Rasmussen", kind: "Boss" },
      { title: "OLI Shelves", details: "Gas Analyzers, Car Batteries, Spark Plugs", kind: "Quest" },
      { title: "Emercom Checkpoint", details: "SE PMC Extract", kind: "Extract" },
      { title: "Railway Exfil", details: "NW PMC Extract", kind: "Extract" },
      { title: "Power Station V-Ex", details: "Paid Car Extract & Power Switch", kind: "Extract" }
    ]
  },
  {
    id: "shoreline",
    shortCode: "SL",
    accentHex: "#4EA874",
    name: "Shoreline",
    players: "10-13 PMCs",
    duration: "45 min",
    description:
      "Health Resort, Pier, Village, and Terminal. Essential for LEDX/Ophthalmoscope (Private Clinic) and The Ticket story finale.",
    extractsSummary: "Tunnel, Road to Customs, Path to Lighthouse, Pier Boat, Climber's Trail",
    bossSummary: "Sanitar (Resort / Pier / Cottages)",
    wikiMapUrl: "https://escapefromtarkov.fandom.com/wiki/Map:Shoreline",
    tarkovDevMapUrl: "https://tarkov.dev/map/shoreline",
    markers: [
      { title: "Health Resort (Sanitar / LEDX)", details: "Private Clinic LEDX/Ophthalmoscope & Boss", kind: "Boss" },
      { title: "Terminal", details: "The Ticket Main Story Finale", kind: "Quest" },
      { title: "Tunnel", details: "SW PMC Extract", kind: "Extract" },
      { title: "Road to Customs", details: "East PMC Extract", kind: "Extract" },
      { title: "Path to Lighthouse", details: "NW Always-Open Extract", kind: "Extract" }
    ]
  },
  {
    id: "lighthouse",
    shortCode: "LH",
    accentHex: "#C8A96E",
    name: "Lighthouse",
    players: "9-12 PMCs",
    duration: "40 min",
    description: "Coastal highway, Chalets, Water Treatment Plant (Rogues), and Lightkeeper's island.",
    extractsSummary: "Southern Road, Northern Checkpoint, Path to Shoreline, Armored Train",
    bossSummary: "Rogues (Water Treatment) & Zryachiy (Island)",
    wikiMapUrl: "https://escapefromtarkov.fandom.com/wiki/Map:Lighthouse",
    tarkovDevMapUrl: "https://tarkov.dev/map/lighthouse",
    markers: [
      { title: "Rogue Compound", details: "Virtex, COFDM & High-Tier Tech", kind: "Boss" },
      { title: "Lightkeeper Bridge", details: "The Ticket Story Contact", kind: "Quest" },
      { title: "Southern Road", details: "South PMC Extract", kind: "Extract" },
      { title: "Northern Checkpoint", details: "North PMC Extract", kind: "Extract" }
    ]
  },
  {
    id: "reserve",
    shortCode: "RS",
    accentHex: "#D9534F",
    name: "Reserve",
    players: "9-12 PMCs",
    duration: "40 min",
    description: "Military base with Knight buildings, Dome, Train Yard, and underground D-2 bunker.",
    extractsSummary: "D-2 (Power), Cliff Descent (Red Rebel + Paracord), Hermetic Door, Armored Train",
    bossSummary: "Glukhar & Guards",
    wikiMapUrl: "https://escapefromtarkov.fandom.com/wiki/Map:Reserve",
    tarkovDevMapUrl: "https://tarkov.dev/map/reserve",
    markers: [
      { title: "Cliff Descent (Red Rebel)", details: "PMC Extract (Requires Red Rebel + Paracord)", kind: "Extract" },
      { title: "D-2 Underground", details: "Power Switch Bunker Extract", kind: "Extract" },
      { title: "Train Yard (Glukhar)", details: "Boss Spawn & Armored Train", kind: "Boss" }
    ]
  },
  {
    id: "streets",
    shortCode: "ST",
    accentHex: "#9C6ADE",
    name: "Streets of Tarkov",
    players: "12-16 PMCs",
    duration: "50 min",
    description:
      "Dense urban map: LexOs, Concordia, Chekannaya 15, Pinewood Hotel. Key to Accidental Witness & mid-late quests.",
    extractsSummary: "Klimov Street (Green Flare), Crash Site, Courtyard, Sewer River, Expo V-Ex",
    bossSummary: "Kaban (LexOs) & Kollontay",
    wikiMapUrl: "https://escapefromtarkov.fandom.com/wiki/Map:Streets_of_Tarkov",
    tarkovDevMapUrl: "https://tarkov.dev/map/streets-of-tarkov",
    markers: [
      { title: "LexOs (Kaban)", details: "Boss Compound & Mines", kind: "Boss" },
      { title: "Klimov Street (Green Flare)", details: "PMC Flare Extract", kind: "Extract" },
      { title: "Crash Site / Courtyard", details: "West PMC Extracts", kind: "Extract" },
      { title: "Kozlov / Story Leads", details: "Accidental Witness & Key Component", kind: "Quest" }
    ]
  },
  {
    id: "labs",
    shortCode: "LB",
    accentHex: "#5B9BD5",
    name: "The Lab",
    players: "6-10 PMCs",
    duration: "35 min",
    description:
      "High-stakes TerraGroup underground facility (Requires Labs Access Keycard). Key to The Unheard, LEDX, and Tech.",
    extractsSummary: "Parking Gate, Cargo Elevator, Main Elevator, Sewage Conduit, Med Block Elevator",
    bossSummary: "TerraGroup Raiders",
    wikiMapUrl: "https://escapefromtarkov.fandom.com/wiki/Map:The_Lab",
    tarkovDevMapUrl: "https://tarkov.dev/map/the-lab",
    markers: [
      { title: "TerraGroup Labs Core", details: "The Unheard Side Story & LEDX/Virtex Spawns", kind: "Quest" },
      { title: "Parking Gate / Cargo Elevator", details: "Button-Activated Extracts (Spawns Raiders)", kind: "Extract" },
      { title: "Main Elevator / Sewage Conduit", details: "Basement Extracts", kind: "Extract" }
    ]
  },
  {
    id: "end_of_the_line",
    shortCode: "EL",
    accentHex: "#E06C75",
    name: "End of the Line",
    players: "4-8 PMCs",
    duration: "40 min",
    description:
      "NEW in Patch 1.4.0.0! Massive Soviet multilevel bunker connected to Reserve's warehouse complex and D-2. Unlocked via Jaeger's The Guiding Hand questline.",
    extractsSummary: "Bunker extracts unlocked via The Guiding Hand (wiki updates in progress)",
    bossSummary: "Povodyr & the Followers (Cultist PMC veterans)",
    wikiMapUrl: "https://escapefromtarkov.fandom.com/wiki/End_of_the_Line",
    tarkovDevMapUrl: "https://tarkov.dev/map/end-of-the-line",
    markers: [
      { title: "Upper Bunker Living Quarters", details: "Boss Povodyr & the Followers patrol", kind: "Boss" },
      { title: "Experimental Nuclear Reactor", details: "Core bunker landmark (currently sealed)", kind: "Quest" },
      { title: "The Guiding Hand Entry", details: "Requires Failed Retreat + Trails questline", kind: "Quest" }
    ]
  },
  {
    id: "icebreaker",
    shortCode: "IB",
    accentHex: "#5B9BD5",
    name: "Icebreaker",
    players: "1-3 PMCs",
    duration: "50 min",
    description:
      "Boreas story chapter location featuring 7 trader quests (War Never Changes, Oil Change, Peaceful Atom, Wiring the Vessel, etc.). Note: Season 2 disables the low-level poster trigger.",
    extractsSummary: "Vessel & transit extracts tied to Boreas progression",
    bossSummary: "Specialized forces / Boreas threats",
    wikiMapUrl: "https://escapefromtarkov.fandom.com/wiki/Icebreaker",
    tarkovDevMapUrl: "https://tarkov.dev/map/icebreaker",
    markers: [
      { title: "Boreas Story Trigger", details: "Seasonal mode requires progression (no poster shortcut)", kind: "Quest" },
      { title: "Reactor & Engineering Deck", details: "Peaceful Atom & Wiring the Vessel", kind: "Quest" }
    ]
  },
  {
    id: "labyrinth",
    shortCode: "LY",
    accentHex: "#9C6ADE",
    name: "The Labyrinth",
    players: "5 PMCs",
    duration: "30 min",
    description:
      "Close-quarters underground complex tied to The Labyrinth story chapter and mid-late trader quests (Lv.26+).",
    extractsSummary: "Sealed subterranean exits",
    bossSummary: "Labyrinth threats",
    wikiMapUrl: "https://escapefromtarkov.fandom.com/wiki/The_Labyrinth",
    tarkovDevMapUrl: "https://tarkov.dev/map/the-labyrinth",
    markers: [
      { title: "Labyrinth Story Chain", details: "Vacate the Premises, Keeper's Word & more", kind: "Quest" }
    ]
  }
];
