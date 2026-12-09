import { QuestItemNeed, StoryChapter, TraderQuest, UnlockItem } from "../types/tarkov";
import { enrichAndOrderQuests } from "../services/questGraph";
import questsFullJson from "./questsFull.json";

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: "story_tour",
    order: 1,
    title: "1. Tour (Main Story)",
    isMainStory: true,
    triggerCondition: "Automatically active at the start of a new wipe / character.",
    summary: "Main 1.0 progression campaign guiding you through unlocking traders and gaining access to all maps.",
    keyDecisionNote:
      "Unlocks core traders (Therapist, Ragman, Skier, Mechanic, Prapor) and map access across Interchange, Customs, Factory, Woods, Shoreline, Reserve, Lighthouse, Streets, and The Lab.",
    requiredItems: [
      "250,000 Roubles (optional Streets)",
      "5x FiR Building Materials",
      "2x FiR Weapons",
      "5x PMC Dogtags",
      "$8,000 USD (optional)",
      "Labs Access Keycard"
    ],
    wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Tour",
    stages: [
      { id: "tour_1", order: 1, title: "1. Escape Ground Zero", map: "Ground Zero", description: "Complete the introductory tutorial raid on Ground Zero." },
      { id: "tour_2", order: 2, title: "2. Talk to Therapist", map: "Traders", description: "Speak with Therapist in the trader menu." },
      { id: "tour_3", order: 3, title: "3. Ensure access to Streets of Tarkov", map: "Traders", description: "Hand over 250,000 Roubles to Therapist (Optional) to unlock Streets access." },
      { id: "tour_4", order: 4, title: "4. Talk to Ragman", map: "Traders", description: "Speak with Ragman to begin Interchange reconnaissance." },
      { id: "tour_5", order: 5, title: "5. Interchange Reconnaissance", map: "Interchange", description: "Survive & extract from Interchange (or visit 3x), then report back to Ragman." },
      { id: "tour_6", order: 6, title: "6. Talk to Skier", map: "Traders", description: "Speak with Skier to unlock Customs objectives." },
      { id: "tour_7", order: 7, title: "7. Customs & Building Materials", map: "Customs", description: "Survive & extract from Customs (or visit 3x) and hand over 5x FiR Building Materials to Skier." },
      { id: "tour_8", order: 8, title: "8. Talk to Mechanic", map: "Traders", description: "Speak with Mechanic to unlock Factory objectives." },
      { id: "tour_9", order: 9, title: "9. Factory & Weapons", map: "Factory", description: "Survive & extract from Factory (or visit 3x) and hand over 2x FiR weapons to Mechanic." },
      { id: "tour_10", order: 10, title: "10. Talk to Skier & Woods", map: "Woods", description: "Eliminate 3 targets on Woods and survive & extract from Woods (or visit 3x)." },
      { id: "tour_11", order: 11, title: "11. Port Terminal & Garrison", map: "Shoreline", description: "Locate the entrance to port Terminal, use the intercom to contact the port garrison, and learn how to escape Tarkov." },
      { id: "tour_12", order: 12, title: "12. Ensure access to Reserve", map: "Shoreline / Traders", description: "Survive & extract from Shoreline (or visit 3x) and hand over 5x PMC dogtags to Prapor (FiR optional)." },
      { id: "tour_13", order: 13, title: "13. Ensure access to Lighthouse", map: "Traders", description: "Hand over $8,000 USD to Mechanic (Collected amount optional)." },
      { id: "tour_14", order: 14, title: "14. Ensure access to The Lab", map: "The Lab / Factory / Streets", description: "Locate Lab entrances (Factory/Streets optional), access The Lab, search top management offices & server room, and locate drainage escape." }
    ]
  },
  {
    id: "story_falling_skies",
    order: 2,
    title: "2. Falling Skies (Main Story)",
    isMainStory: true,
    triggerCondition: "Triggered via Tour progression.",
    summary: "Investigate the downed plane on Woods, recover and repair the flight recorder with Prapor, and secure the Armored Case.",
    keyDecisionNote:
      "CRITICAL CHOICE (Stage 12): Choose to HAND OVER the Armored Case to Prapor or KEEP it for yourself (keeping it costs significant Prapor rep and alters The Ticket).",
    requiredItems: ["Prapor LL2", "2,000 USD (Optional)", "2x FiR Toolset", "3x FiR Rechargeable Battery", "5x FiR Printed Circuit Board"],
    wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Falling_Skies",
    stages: [
      { id: "fs_1", order: 1, title: "1. Locate the Fallen Plane", map: "Woods", description: "Locate the downed plane on Woods near Jaeger's camp." },
      { id: "fs_2", order: 2, title: "2. Reach Prapor Loyalty Level 2", map: "Traders", description: "Level up Prapor to LL2." },
      { id: "fs_3", order: 3, title: "3. Ask Traders About the Plane", map: "Traders", description: "Talk to Prapor, Therapist, Skier, Mechanic, and Jaeger." },
      { id: "fs_4", order: 4, title: "4. (Optional) Pay Therapist 2,000 USD", map: "Traders", description: "Hand over 2,000 USD to Therapist for details on the correct G-Wagon SUV." },
      { id: "fs_5", order: 5, title: "5. Retrieve G-Wagon Flash Drive", map: "Shoreline", description: "Retrieve the flash drive from the G-Wagon SUV near Tunnel on Shoreline." },
      { id: "fs_6", order: 6, title: "6. Hand Over Flash Drive to Prapor", map: "Traders", description: "Turn in the flash drive and wait for Prapor's intel (time gate)." },
      { id: "fs_7", order: 7, title: "7. Retrieve Flight Recorder", map: "Woods", description: "Retrieve the plane's flight recorder." },
      { id: "fs_8", order: 8, title: "8. Stash Flight Recorder", map: "Shoreline", description: "Leave the flight recorder in the corner room of the house on Fishers' Island." },
      { id: "fs_9", order: 9, title: "9. Hand Over FiR Repair Items to Prapor", map: "Traders", description: "Visit Prapor and hand over 2x FiR Toolset, 3x FiR Rechargeable Battery, and 5x FiR Printed Circuit Board." },
      { id: "fs_10", order: 10, title: "10. Wait for Recorder Repair", map: "Traders", description: "Wait for Prapor's longer time gate during the flight recorder repair." },
      { id: "fs_11", order: 11, title: "11. Hand Over Transcript & Flash Drive", map: "Traders", description: "Hand over the flight crew's transcript and Elektronik's secure flash drive to Prapor, then wait for info." },
      { id: "fs_12", order: 12, title: "12. Retrieve Armored Case (Final Choice)", map: "Woods", description: "Retrieve the Armored Case and choose: Hand over to Prapor OR Keep it for yourself." }
    ]
  },
  {
    id: "story_the_ticket",
    order: 3,
    title: "3. The Ticket (Main Story Finale)",
    isMainStory: true,
    triggerCondition: "Follows Falling Skies. Requires Hideout Intelligence Center Level 1.",
    summary: "Decode the Armored Case with Mr. Kerman / Mechanic / Lightkeeper, obtain Kruglov's RFID card ('The Ticket'), and escape via Terminal.",
    keyDecisionNote:
      "4 ENDINGS: Accept Kerman's offer (Savior / Debtor / Fallen) OR Refuse Kerman & pay 500M Roubles to Prapor (Survivor).",
    requiredItems: ["Hideout: Intelligence Center Lv.1", "3x FiR Blue Folders (Prapor Branch)", "Yellow Signal Flare (Interchange)", "Experimental Signal Jammer (Labs)"],
    wikiUrl: "https://escapefromtarkov.fandom.com/wiki/The_Ticket",
    stages: [
      { id: "tt_1", order: 1, title: "1. Build Intelligence Center Lv.1", map: "Hideout", description: "Build Intelligence Center Level 1 in your Hideout." },
      { id: "tt_2", order: 2, title: "2. Talk to Mr. Kerman (Laptop)", map: "Hideout", description: "Speak to Mr. Kerman via the Intelligence Center laptop, then wait 2-6 hours." },
      { id: "tt_3", order: 3, title: "3. Talk to Prapor & Report to Kerman", map: "Traders / Hideout", description: "Speak with Prapor in the trader menu, then report back to Mr. Kerman." },
      { id: "tt_4", order: 4, title: "4. [Branch A] Locate Prapor's Camp & Note", map: "Lighthouse", description: "(If gave case to Prapor) Locate camp near Southern Road, find Note from Prapor's men, and tell Kerman." },
      { id: "tt_5", order: 5, title: "5. [Branch A] Lightkeeper, Blue Folders & Flare", map: "Interchange / Lighthouse", description: "Talk to Lightkeeper, get 3x FiR Blue Folders, launch yellow flare at ULTRA entrance, kill 15 targets (opt), deliver to Lightkeeper." },
      { id: "tt_6", order: 6, title: "6. Obtain Experimental Signal Jammer", map: "The Lab", description: "Ask Mechanic for help, retrieve the Experimental Signal Jammer from The Lab, and unlock the Armored Case." },
      { id: "tt_7", order: 7, title: "7. Obtain 'The Ticket' (RFID Card)", map: "Hideout", description: "Read the instructions inside the Armored Case, obtain Kruglov's RFID keycard, and contact Mr. Kerman." },
      { id: "tt_8", order: 8, title: "8. Choose Ending Route", map: "Hideout / Traders", description: "Accept Mr. Kerman's offer (Savior / Debtor / Fallen) OR Refuse & pay 500,000,000 Roubles to Prapor (Survivor)." },
      { id: "tt_9", order: 9, title: "9. Escape via Port Terminal", map: "Shoreline (Terminal)", description: "Arrive at Terminal entrance, swipe the RFID keycard at the intercom, pass security, and escape Tarkov." }
    ]
  },
  {
    id: "story_accidental_witness",
    order: 4,
    title: "Accidental Witness (Side Story)",
    isMainStory: false,
    triggerCondition: "Discovered dynamically via notes/clues in raid.",
    summary: "Investigation into a debtor named Kozlov across Customs, Streets of Tarkov, and Shoreline.",
    requiredItems: ["Customs / Streets / Shoreline keys"],
    wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Accidental_Witness",
    stages: [
      { id: "aw_1", order: 1, title: "Find Kozlov's Trail", map: "Customs", description: "Locate initial evidence regarding Kozlov on Customs." },
      { id: "aw_2", order: 2, title: "Track Leads in the City", map: "Streets of Tarkov", description: "Investigate Kozlov's contacts and hideouts on Streets of Tarkov." },
      { id: "aw_3", order: 3, title: "Resolve the Investigation", map: "Shoreline", description: "Follow the final trail to Shoreline to conclude the chapter." }
    ]
  },
  {
    id: "story_batya",
    order: 5,
    title: "Batya (Side Story)",
    isMainStory: false,
    triggerCondition: "Discovered by interacting with specific in-raid story triggers.",
    summary: "Multi-stage narrative investigation delving into local faction history and character lore.",
    requiredItems: [],
    wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Story_chapters",
    stages: [
      { id: "bat_1", order: 1, title: "Trigger Batya Lead", map: "Various", description: "Find the starting story item/note in raid." },
      { id: "bat_2", order: 2, title: "Complete Batya Field Objectives", map: "Various", description: "Follow sequential narrative steps and extract with evidence." }
    ]
  },
  {
    id: "story_blue_fire",
    order: 6,
    title: "Blue Fire (Side Story)",
    isMainStory: false,
    triggerCondition: "Discovered in raid via hidden lore objects.",
    summary: "Sequential investigative storyline uncovering anomalous events and TerraGroup-adjacent operations.",
    requiredItems: [],
    wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Story_chapters",
    stages: [
      { id: "bf_1", order: 1, title: "Discover Blue Fire Clue", map: "Various", description: "Locate the initial Blue Fire investigative trigger." },
      { id: "bf_2", order: 2, title: "Follow Blue Fire Sequence", map: "Various", description: "Complete all sequential stages of the Blue Fire chapter." }
    ]
  },
  {
    id: "story_boreas",
    order: 7,
    title: "Boreas (Side Story)",
    isMainStory: false,
    triggerCondition: "Narrative expansion story chapter.",
    summary: "Post-release side story chapter with multi-map investigative stages.",
    requiredItems: [],
    wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Story_chapters",
    stages: [
      { id: "bor_1", order: 1, title: "Initiate Boreas Chapter", map: "Various", description: "Unlock and begin the Boreas investigative chain." },
      { id: "bor_2", order: 2, title: "Complete Boreas Objectives", map: "Various", description: "Finish all Boreas stages." }
    ]
  },
  {
    id: "story_labyrinth",
    order: 8,
    title: "The Labyrinth (Side Story)",
    isMainStory: false,
    triggerCondition: "Discovered via specialized raid triggers / keys.",
    summary: "Intricate multi-stage investigative chapter requiring careful navigation and puzzle/objective tracking.",
    requiredItems: [],
    wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Story_chapters",
    stages: [
      { id: "lab_1", order: 1, title: "Enter The Labyrinth Chain", map: "Various", description: "Locate the entry trigger for The Labyrinth." },
      { id: "lab_2", order: 2, title: "Solve & Extract", map: "Various", description: "Complete the investigative stages and extract safely." }
    ]
  },
  {
    id: "story_unheard",
    order: 9,
    title: "The Unheard (Side Story)",
    isMainStory: false,
    triggerCondition: "Late-game TerraGroup investigation.",
    summary: "Dives into TerraGroup's hidden activities, mysterious protocols, and special catalysts. Requires high-tier keys and Labs access.",
    requiredItems: ["TerraGroup Labs Access Keycard", "High-tier Keys", "Special Catalysts"],
    wikiUrl: "https://escapefromtarkov.fandom.com/wiki/The_Unheard",
    stages: [
      { id: "unh_1", order: 1, title: "Uncover TerraGroup Protocol", map: "Streets / Lighthouse", description: "Find initial TerraGroup intelligence and catalyst leads." },
      { id: "unh_2", order: 2, title: "Infiltrate The Lab", map: "The Lab", description: "Use Labs access keycards and high-tier keys to investigate hidden protocols." },
      { id: "unh_3", order: 3, title: "Complete The Unheard", map: "The Lab / Various", description: "Secure catalysts and conclude the TerraGroup side arc." }
    ]
  },
  {
    id: "story_they_are_already_here",
    order: 10,
    title: "They Are Already Here (Side Story)",
    isMainStory: false,
    triggerCondition: "Discovered dynamically in raid.",
    summary: "Hidden investigative side chapter tied to overarching Tarkov lore and Terminal.",
    requiredItems: [],
    wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Story_chapters",
    stages: [
      { id: "taah_1", order: 1, title: "Locate Hidden Evidence", map: "Various", description: "Discover the starting note/item in raid." },
      { id: "taah_2", order: 2, title: "Complete Lore Investigation", map: "Various", description: "Follow the remaining leads to finish the chapter." }
    ]
  }
];

function q(
  id: string,
  name: string,
  trader: string,
  map: string,
  minLevel: number,
  prerequisites: string[],
  objectives: string[],
  rewards: string[],
  keyItems: string[],
  wikiUrl: string,
  isKappaRequired = false
): TraderQuest {
  return {
    id,
    orderHint: 0,
    chainDepth: 0,
    section: "Early (Lv.1-14)",
    name,
    trader,
    map,
    minLevel,
    isKappaRequired,
    prerequisites,
    prerequisiteNames: "",
    unlocksNextNames: "",
    impactCount: 0,
    objectives,
    rewards,
    keyItems,
    wikiUrl
  };
}

const CORE_SEED_QUESTS: TraderQuest[] = [
  q("first_in_line", "First in Line", "Therapist", "Ground Zero", 1, [], ["Locate the Emercom station on Ground Zero", "Hand over 3 FiR medical items"], ["1,200 EXP", "Therapist +0.02", "14,000 Roubles"], [], "https://escapefromtarkov.fandom.com/wiki/First_in_Line"),
  q("shooting_cans", "Shooting Cans", "Prapor", "Ground Zero", 1, [], ["Locate Utyos & AGS on Ground Zero", "Eliminate 5 targets on Ground Zero"], ["1,600 EXP", "Prapor +0.02", "18,000 Roubles"], [], "https://escapefromtarkov.fandom.com/wiki/Shooting_Cans"),
  q("burning_rubber", "Burning Rubber", "Skier", "Ground Zero", 1, [], ["Use the paid vehicle extract on Ground Zero"], ["1,900 EXP", "Skier +0.02", "18,000 Roubles"], [], "https://escapefromtarkov.fandom.com/wiki/Burning_Rubber"),
  q("saving_the_mole", "Saving the Mole", "Mechanic", "Ground Zero", 1, [], ["Locate TerraGroup parking & scientist office", "Hand over scientist's hard drive"], ["2,400 EXP", "Mechanic +0.02", "20,000 Roubles"], [], "https://escapefromtarkov.fandom.com/wiki/Saving_the_Mole"),
  q("debut", "Debut", "Prapor", "Customs / Woods / Interchange", 1, ["shooting_cans"], ["Eliminate 5 Scavs", "Hand over 2 MP-133 shotguns (Non-FiR OK)"], ["1,700 EXP", "Prapor +0.03", "Unlocks AKS-74U"], ["2x MP-133 Shotgun (Jaeger LL1)"], "https://escapefromtarkov.fandom.com/wiki/Debut"),
  q("shortage", "Shortage", "Therapist", "Any", 1, ["first_in_line"], ["Hand over 3 FiR Salewa first aid kits"], ["2,000 EXP", "Therapist +0.03", "18,000 Roubles"], ["3x Salewa (FiR)"], "https://escapefromtarkov.fandom.com/wiki/Shortage"),
  q("gunsmith_1", "Gunsmith - Part 1", "Mechanic", "Hideout / Stash", 2, ["saving_the_mole"], ["Modify an MP-133 shotgun per Mechanic specs"], ["2,000 EXP", "Mechanic +0.02", "25,000 Roubles"], [], "https://escapefromtarkov.fandom.com/wiki/Gunsmith_-_Part_1"),
  q("checking", "Checking", "Prapor", "Customs", 2, ["debut"], ["Obtain bronze pocket watch from Customs tanker truck (Machinery Key)"], ["2,100 EXP", "Prapor +0.03", "15,000 Roubles"], ["Machinery Key"], "https://escapefromtarkov.fandom.com/wiki/Checking"),
  q("introduction", "Introduction (Unlock Jaeger)", "Mechanic", "Woods", 2, ["gunsmith_1"], ["Locate Jaeger's camp on Woods & hand over encrypted message"], ["2,000 EXP", "UNLOCKS TRADER: JAEGER"], [], "https://escapefromtarkov.fandom.com/wiki/Introduction"),
  q("supplier", "Supplier", "Skier", "Any", 5, ["burning_rubber"], ["Hand over 1 FiR Module-3M armor & 1 FiR TOZ-106"], ["3,300 EXP", "Skier +0.04", "65,000 Roubles"], ["1x Module-3M (FiR)", "1x TOZ-106 (FiR)"], "https://escapefromtarkov.fandom.com/wiki/Supplier"),
  q("sanitary_standards_1", "Sanitary Standards - Part 1", "Therapist", "Interchange / Customs", 4, ["shortage"], ["Hand over 1 FiR Gas Analyzer to Therapist"], ["2,200 EXP", "Therapist +0.03", "14,000 Roubles"], ["1x Gas Analyzer (FiR)"], "https://escapefromtarkov.fandom.com/wiki/Sanitary_Standards_-_Part_1"),
  q("acquaintance", "Acquaintance", "Jaeger", "Woods / Interchange", 2, ["introduction"], ["Hand over 2 FiR Iskra, 2 FiR Large Beef Stew, 2 FiR Emelya"], ["2,300 EXP", "Jaeger +0.03", "35,000 Roubles"], ["2x Iskra (FiR)", "2x Large Beef Stew (FiR)", "2x Emelya (FiR)"], "https://escapefromtarkov.fandom.com/wiki/Acquaintance"),
  q("stirrup", "Stirrup", "Skier", "Factory / Any", 8, ["supplier"], ["Eliminate 3 PMCs while using pistols"], ["5,200 EXP", "Skier +0.04", "65,000 Roubles"], [], "https://escapefromtarkov.fandom.com/wiki/Stirrup"),
  q("whats_on_flash_drive", "What's on the Flash Drive?", "Skier", "Any", 8, ["supplier"], ["Hand over 2 FiR Secure Flash Drives to Skier"], ["4,500 EXP", "Skier +0.04", "30,000 Roubles"], ["2x Secure Flash Drive (FiR)"], "https://escapefromtarkov.fandom.com/wiki/What%27s_on_the_Flash_Drive%3F"),
  q("search_mission", "Search Mission", "Prapor", "Woods", 5, ["debut"], ["Find Prapor's missing convoy & USEC camp on Woods"], ["2,800 EXP", "Prapor +0.03", "Compass"], [], "https://escapefromtarkov.fandom.com/wiki/Search_Mission"),
  q("delivery_from_the_past", "Delivery From the Past", "Prapor", "Customs / Factory", 5, ["checking"], ["Grab Tarcone Director's case on Customs & stash in Factory"], ["4,000 EXP", "Prapor +0.03", "20,000 Roubles"], ["Tarcone Director's Office Key"], "https://escapefromtarkov.fandom.com/wiki/Delivery_From_the_Past"),
  q("bp_depot", "BP Depot", "Prapor", "Customs", 5, ["delivery_from_the_past"], ["Mark 4 fuel tankers on Customs with MS2000 Markers"], ["2,900 EXP", "Prapor +0.03", "22,000 Roubles"], ["4x MS2000 Marker"], "https://escapefromtarkov.fandom.com/wiki/BP_Depot"),
  q("postman_pat_1", "Postman Pat - Part 1", "Prapor", "Factory", 10, ["checking"], ["Obtain messenger letter in Factory & hand over to Therapist"], ["5,900 EXP", "Prapor +0.03"], [], "https://escapefromtarkov.fandom.com/wiki/Postman_Pat_-_Part_1"),
  q("postman_pat_2", "Postman Pat - Part 2", "Therapist", "Factory", 10, ["postman_pat_1"], ["Hand over letter to Therapist (Kappa Prereq)"], ["4,200 EXP", "Therapist +0.03"], [], "https://escapefromtarkov.fandom.com/wiki/Postman_Pat_-_Part_2", true),
  q("friend_from_west_1", "Friend from the West - Part 1", "Skier", "Any", 9, ["whats_on_flash_drive"], ["Eliminate 7 USEC PMCs & hand over 2 USEC dogtags"], ["10,100 EXP", "Skier +0.05"], [], "https://escapefromtarkov.fandom.com/wiki/Friend_from_the_West_-_Part_1"),
  q("friend_from_west_2", "Friend from the West - Part 2", "Skier", "Stash", 9, ["friend_from_west_1"], ["Hand over $6,000 USD to Skier"], ["11,400 EXP", "UNLOCKS PEACEKEEPER QUESTLINE"], ["$6,000 USD"], "https://escapefromtarkov.fandom.com/wiki/Friend_from_the_West_-_Part_2"),
  q("gunsmith_5", "Gunsmith - Part 5", "Mechanic", "Stash", 13, ["gunsmith_1"], ["Complete Gunsmith 2-4 and modify DVL-10 Saboteur"], ["7,000 EXP", "Mechanic +0.03", "Ammo Case Progression"], [], "https://escapefromtarkov.fandom.com/wiki/Gunsmith_-_Part_5"),
  q("higher_they_fly", "The Higher They Fly", "Ref", "Arena / Main", 12, [], ["Complete Ref progression task objectives"], ["1x Ammunition Case (Direct Reward)", "GP Coins"], [], "https://escapefromtarkov.fandom.com/wiki/The_Higher_They_Fly"),
  q("chemical_1", "Chemical - Part 1", "Skier", "Customs", 10, ["supplier"], ["Obtain Deputy Chief info on Customs & hand over Dorm 220 key"], ["4,800 EXP", "Skier +0.03"], ["Dorm Room 220 Key"], "https://escapefromtarkov.fandom.com/wiki/Chemical_-_Part_1"),
  q("chemical_3", "Chemical - Part 3", "Skier", "Factory", 11, ["chemical_1"], ["Find syringe in Factory breach room (Kappa Prereq)"], ["5,800 EXP", "Skier +0.04"], [], "https://escapefromtarkov.fandom.com/wiki/Chemical_-_Part_3", true),
  q("key_component", "Key Component", "Therapist", "Streets / Lighthouse", 20, ["sanitary_standards_1"], ["Complete Therapist medical/key component objectives"], ["1x Injector Case (Direct Reward)", "Therapist Rep"], [], "https://escapefromtarkov.fandom.com/wiki/Key_Component"),
  q("sew_it_good_1", "Sew it Good - Part 1", "Ragman", "Stash / Any", 20, ["big_sale"], ["Hand over 1 FiR Ski hat with holes & 1 FiR Pilgrim backpack"], ["11,600 EXP", "Ragman +0.03"], ["1x Pilgrim (FiR)", "1x Ski Hat w/ holes (FiR)"], "https://escapefromtarkov.fandom.com/wiki/Sew_it_Good_-_Part_1"),
  q("sew_it_good_2", "Sew it Good - Part 2", "Ragman", "Stash / Any", 25, ["sew_it_good_1"], ["Hand over 2 Gzhel-K armors (<50% & 50-100% durability) (Kappa Prereq)"], ["15,800 EXP", "Ragman +0.03"], ["2x Gzhel-K Armor"], "https://escapefromtarkov.fandom.com/wiki/Sew_it_Good_-_Part_2", true),
  q("tarkov_shooter_4", "The Tarkov Shooter - Part 4", "Jaeger", "Any", 15, ["acquaintance"], ["Eliminate 5 PMCs >80m with bolt-action rifles (Kappa Prereq)"], ["14,000 EXP", "Jaeger +0.03"], [], "https://escapefromtarkov.fandom.com/wiki/The_Tarkov_Shooter_-_Part_4", true),
  q("farming_4", "Farming - Part 4", "Mechanic", "Interchange / Labs", 14, ["gunsmith_1"], ["Hand over 3 FiR Graphics Cards & 8 FiR CPU Fans"], ["8,900 EXP", "1x Bitcoin", "200,000 Roubles"], ["3x Graphics Card (FiR)", "8x CPU Fan (FiR)"], "https://escapefromtarkov.fandom.com/wiki/Farming_-_Part_4"),
  q("shooter_born_in_heaven", "A Shooter Born in Heaven", "Mechanic", "Multiple Maps", 20, ["farming_4"], ["5 PMC bolt-action headshots on each required map (Kappa Prereq)"], ["1x Weapon Case (Direct Reward)", "Mechanic +0.04"], [], "https://escapefromtarkov.fandom.com/wiki/A_Shooter_Born_in_Heaven", true),
  q("private_clinic", "Private Clinic", "Therapist", "Shoreline / Labs", 35, ["sanitary_standards_1"], ["Hand over 1 FiR LEDX & 1 FiR Ophthalmoscope"], ["1x T H I C C Items Case (Direct Reward!)", "Therapist +0.05"], ["1x LEDX (FiR)", "1x Ophthalmoscope (FiR)"], "https://escapefromtarkov.fandom.com/wiki/Private_Clinic"),
  q("only_business", "Only Business", "Ragman", "Traders", 15, [], ["Reach Ragman Loyalty Level 2"], ["8,000 EXP", "Unlocks Make ULTRA Great Again & Big Sale"], [], "https://escapefromtarkov.fandom.com/wiki/Only_Business"),
  q("make_ultra_great_again", "Make ULTRA Great Again", "Ragman", "Interchange", 15, ["only_business"], ["Eliminate 25 Scavs on Interchange"], ["8,900 EXP", "Ragman +0.03"], [], "https://escapefromtarkov.fandom.com/wiki/Make_ULTRA_Great_Again"),
  q("big_sale", "Big Sale", "Ragman", "Interchange", 15, ["only_business"], ["Check AVOKADO, KOSTIN, tRend, DINO CLOTHES, TOP BRAND"], ["8,500 EXP", "Ragman +0.03"], [], "https://escapefromtarkov.fandom.com/wiki/Big_Sale"),
  q("fishing_gear", "Fishing Gear", "Peacekeeper", "Shoreline", 10, ["friend_from_west_2"], ["Stash SV-98 & Leatherman Multitool at Shoreline boat"], ["5,700 EXP", "Peacekeeper +0.03", "$700 USD"], ["1x SV-98", "1x Leatherman Multitool"], "https://escapefromtarkov.fandom.com/wiki/Fishing_Gear"),
  q("tigr_safari", "Tigr Safari", "Peacekeeper", "Customs", 10, ["fishing_gear"], ["Mark 3 Tigr vehicles on Customs"], ["6,200 EXP", "Peacekeeper +0.03", "$800 USD"], ["3x MS2000 Marker"], "https://escapefromtarkov.fandom.com/wiki/Tigr_Safari"),
  q("humanitarian_supplies", "Humanitarian Supplies", "Peacekeeper", "Shoreline", 11, ["tigr_safari"], ["Mark 2 UN trucks, hand over 5 MREs, kill 10 Scavs in UNTAR gear"], ["7,800 EXP", "Peacekeeper +0.04", "$1,000 USD"], ["5x MRE", "UNTAR Armor & Helmet"], "https://escapefromtarkov.fandom.com/wiki/Humanitarian_Supplies"),
  q("spa_tour_1", "Spa Tour - Part 1", "Peacekeeper", "Shoreline", 12, ["humanitarian_supplies"], ["Eliminate 7 Scavs on Shoreline with 12ga shotgun headshots"], ["6,900 EXP", "Peacekeeper +0.03", "$900 USD"], [], "https://escapefromtarkov.fandom.com/wiki/Spa_Tour_-_Part_1"),
  q("spa_tour_7", "Spa Tour - Part 7", "Peacekeeper", "Any", 14, ["spa_tour_1"], ["Complete Spa Tour 2-6 & hand over FiR meds/tools (Kappa Prereq)"], ["11,500 EXP", "Peacekeeper +0.04"], [], "https://escapefromtarkov.fandom.com/wiki/Spa_Tour_-_Part_7", true),
  q("punisher_1", "The Punisher - Part 1", "Prapor", "Shoreline", 17, ["bp_depot"], ["Eliminate 15 Scavs on Shoreline using AKM series"], ["10,200 EXP", "Prapor +0.04"], [], "https://escapefromtarkov.fandom.com/wiki/The_Punisher_-_Part_1"),
  q("punisher_6", "The Punisher - Part 6", "Prapor", "Any", 21, ["punisher_1"], ["Complete Punisher 2-5, kill 15 PMCs with SVD, 14 dogtags"], ["Secure Container Epsilon (2x4)", "Prapor +0.05"], [], "https://escapefromtarkov.fandom.com/wiki/The_Punisher_-_Part_6"),
  q("collector", "Collector (KAPPA CONTAINER)", "Fence", "All Maps", 42, ["chemical_3", "sew_it_good_2", "shooter_born_in_heaven", "tarkov_shooter_4", "postman_pat_2", "spa_tour_7"], ["Lv.42, LL4 all 7 main traders, +3.0 Fence Rep, 44 FiR Streamer items"], ["Secure Container Kappa (3x4, 12 slots)"], ["44x Unique FiR Streamer Items"], "https://escapefromtarkov.fandom.com/wiki/Collector", true)
];

const coreNames = new Set(CORE_SEED_QUESTS.map((x) => x.name.toLowerCase()));
const extraWikiQuests = (questsFullJson as TraderQuest[]).filter(
  (x) => !coreNames.has(x.name.toLowerCase()) && !x.name.toLowerCase().includes("collector")
);

export const SEED_TRADER_QUESTS: TraderQuest[] = enrichAndOrderQuests([
  ...CORE_SEED_QUESTS,
  ...extraWikiQuests
]);

export const UNLOCK_ITEMS: UnlockItem[] = [
  {
    id: "unlock_junkbox",
    name: "Lucky Scav Junk Box",
    category: "Storage Cases",
    trader: "Therapist",
    loyaltyLevel: "LL1 (or Lavatory Lv.2)",
    unlockType: "Direct Purchase / Craft",
    barterOrCost: "~1.1M Roubles (Therapist LL1) or Lavatory Lv.2 craft (Mag cases, Bolts, Duct tape, Metal parts)",
    whyGood: "196 slots (14x14) for all FiR quest items, barter goods, and hideout materials. Buy this FIRST every wipe!",
    wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Lucky_Scav_Junk_box"
  },
  {
    id: "unlock_ammocase_barter",
    name: "Ammunition Case (Barter / Reward)",
    category: "Storage Cases",
    trader: "Mechanic / Ref",
    loyaltyLevel: "Mechanic LL1 / Ref LL2",
    unlockType: "Quest Reward / Barter",
    requiredQuestId: "higher_they_fly",
    requiredQuestName: "The Higher They Fly (Ref)",
    barterOrCost: "Mechanic LL1 Barter (Thermite + Eagle Gunpowder) or Ref LL2 GP Coins, or direct reward from The Higher They Fly",
    whyGood: "49 slots (7x7) for loose ammo & ammo packs. Saves huge stash space early wipe.",
    wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Ammunition_case"
  },
  {
    id: "unlock_ammocase_buy",
    name: "Ammunition Case (Cash Purchase)",
    category: "Storage Cases",
    trader: "Mechanic",
    loyaltyLevel: "LL2",
    unlockType: "Trader LL Purchase",
    requiredQuestId: "gunsmith_5",
    requiredQuestName: "Gunsmith - Part 5",
    barterOrCost: "Roubles at Mechanic LL2 (also used in T H I C C Weapon Case barters)",
    whyGood: "Easy unlimited ammo storage once Mechanic LL2 is unlocked.",
    wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Ammunition_case"
  },
  {
    id: "unlock_weaponcase",
    name: "Weapon Case",
    category: "Storage Cases",
    trader: "Mechanic / Jaeger",
    loyaltyLevel: "Mechanic LL3 / Jaeger LL4",
    unlockType: "Quest Reward / Barter",
    requiredQuestId: "shooter_born_in_heaven",
    requiredQuestName: "A Shooter Born in Heaven",
    barterOrCost: "Direct reward from Shooter Born in Heaven, or Mechanic/Jaeger barters (Motors, Wires, Bitcoins/Toolsets)",
    whyGood: "50 slots (10x5) for rifles, SMGs, and attachments. Essential mid-wipe stash organizer.",
    wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Weapon_case"
  },
  {
    id: "unlock_thicc_weaponcase",
    name: "T H I C C Weapons Case",
    category: "Storage Cases",
    trader: "Mechanic / Jaeger",
    loyaltyLevel: "LL4",
    unlockType: "High-Tier Barter",
    barterOrCost: "Mechanic LL4 / Jaeger LL4 Barter (Bitcoins, GP Coins, or Weapon/Ammo Case + Fuel combos)",
    whyGood: "Massive 90-slot (6x15) weapon storage container.",
    wikiUrl: "https://escapefromtarkov.fandom.com/wiki/T_H_I_C_C_Weapon_case"
  },
  {
    id: "unlock_thicc_itemscase",
    name: "T H I C C Items Case",
    category: "Storage Cases",
    trader: "Therapist",
    loyaltyLevel: "Lv.35 Quest / LL4 Barter",
    unlockType: "Quest Reward",
    requiredQuestId: "private_clinic",
    requiredQuestName: "Private Clinic (Therapist Lv.35)",
    barterOrCost: "FREE reward from Private Clinic (1x FiR LEDX + 1x FiR Ophthalmoscope), or Therapist LL4 barter",
    whyGood: "196-slot (14x14) universal container that holds cases, rigs, armor, and weapons. Biggest stash milestone!",
    wikiUrl: "https://escapefromtarkov.fandom.com/wiki/T_H_I_C_C_items_case"
  },
  {
    id: "unlock_itemscase",
    name: "Items Case",
    category: "Storage Cases",
    trader: "Therapist",
    loyaltyLevel: "LL3 / LL4",
    unlockType: "Euro Purchase / Dogtag Barter",
    barterOrCost: "Therapist LL3 (~16,600 Euros) or Therapist LL3 Dogtag barter",
    whyGood: "64 slots (8x8) for armor, helmets, rigs, and miscellaneous gear.",
    wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Items_case"
  },
  {
    id: "unlock_magcase",
    name: "Magazine Case",
    category: "Storage Cases",
    trader: "Mechanic / Hideout",
    loyaltyLevel: "Lavatory Lv.2",
    unlockType: "Hideout Craft / Barter",
    barterOrCost: "Lavatory Lv.2 Craft (Expeditionary Fuel Tanks, Bolts, Screw nuts, Metal scissors)",
    whyGood: "49 slots (7x7) for magazines; also used as a craft ingredient for Lucky Scav Junk Box.",
    wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Magazine_case"
  },
  {
    id: "unlock_medcase",
    name: "Medicine Case (Medcase)",
    category: "Storage Cases",
    trader: "Therapist",
    loyaltyLevel: "LL2 / LL3",
    unlockType: "Barter / Purchase",
    barterOrCost: "Therapist LL2/LL3 Barter (Bloodsets, Syringes, Vaseline) or direct purchase at LL3",
    whyGood: "49 slots (7x7) for Salewas, AFAKs, Grizzlies, splints, and stims.",
    wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Medicine_case"
  },
  {
    id: "unlock_holodilnick",
    name: "Mr. Holodilnick Thermal Bag",
    category: "Storage Cases",
    trader: "Jaeger",
    loyaltyLevel: "LL2",
    unlockType: "Trader Barter",
    requiredQuestId: "acquaintance",
    requiredQuestName: "Acquaintance (Jaeger)",
    barterOrCost: "Jaeger LL2 Barter (Hot Rod, TarCola, Squash, Herring)",
    whyGood: "64 slots (8x8) strictly for food, drinks, Moonshine, and Sugar.",
    wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Mr._Holodilnick_thermal_bag"
  },
  {
    id: "unlock_docscase",
    name: "Documents Case",
    category: "Secure & Key Cases",
    trader: "Therapist",
    loyaltyLevel: "LL2 / LL3",
    unlockType: "Trader Barter",
    barterOrCost: "Therapist Barter (Cat figurine, Lion, Horse figurines)",
    whyGood: "16 slots (4x4) in a 1x2 footprint. Fits inside secure container for keys, keycards, cash, and Intelligence.",
    wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Documents_case"
  },
  {
    id: "unlock_injectorcase",
    name: "Injector Case",
    category: "Secure & Key Cases",
    trader: "Therapist",
    loyaltyLevel: "Quest Reward / LL3+",
    unlockType: "Quest Reward",
    requiredQuestId: "key_component",
    requiredQuestName: "Key Component (Therapist)",
    barterOrCost: "Direct reward from Therapist's Key Component quest, or found in Marked Rooms",
    whyGood: "9 slots (3x3) in a 1x1 footprint! Holds Propital, SJ6, MULE, eTG-change, Zagustin inside your secure container.",
    wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Injector_case"
  },
  {
    id: "unlock_sicc",
    name: "S I C C Organizational Pouch",
    category: "Secure & Key Cases",
    trader: "Jaeger",
    loyaltyLevel: "LL4",
    unlockType: "Trader Barter",
    barterOrCost: "Jaeger LL4 Barter: 12x Paracord, 15x Duct tape, 15x Insulating tape, 15x Pack of nails",
    whyGood: "25 slots (5x5) in 1x2! Best-in-slot pouch for keys, keycards, dogtags, bitcoins, and cash.",
    wikiUrl: "https://escapefromtarkov.fandom.com/wiki/S_I_C_C_organizational_pouch"
  },
  {
    id: "unlock_keytool",
    name: "Keytool",
    category: "Secure & Key Cases",
    trader: "Therapist",
    loyaltyLevel: "LL3",
    unlockType: "Trader Barter",
    barterOrCost: "Therapist LL3 Barter (Hydrogen peroxide, Ibuprofen, etc.)",
    whyGood: "16 slots (4x4) for keys in a tiny 1x1 secure container slot.",
    wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Key_tool"
  },
  {
    id: "unlock_kappa",
    name: "Secure Container Kappa",
    category: "Secure & Key Cases",
    trader: "Fence",
    loyaltyLevel: "Lv.42 + All LL4 Traders",
    unlockType: "Final Quest Reward",
    requiredQuestId: "collector",
    requiredQuestName: "Collector (Fence)",
    barterOrCost: "Level 42, LL4 all 7 main traders, Fence +3.0 rep, 44 FiR Streamer Items",
    whyGood: "12-slot (3x4) ultimate secure container.",
    wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Secure_container_Kappa"
  }
];

export const QUEST_ITEM_NEEDS: QuestItemNeed[] = [
  { id: "item_salewa", name: "Salewa First Aid Kit", category: "Medical / Stims", totalNeeded: 3, mustBeFir: true, usedFor: ["Shortage (Therapist)"], wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Salewa_first_aid_kit" },
  { id: "item_morphine", name: "Morphine Injector", category: "Medical / Stims", totalNeeded: 4, mustBeFir: true, usedFor: ["Painkiller (Therapist)"], wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Morphine_injector" },
  { id: "item_ledx", name: "LEDX Skin Transilluminator", category: "Medical / Stims", totalNeeded: 2, mustBeFir: true, usedFor: ["Private Clinic (THICC Items Case!)", "Medstation Lv.3 (Hideout)"], wikiUrl: "https://escapefromtarkov.fandom.com/wiki/LEDX_Skin_Transilluminator" },
  { id: "item_ophthalmoscope", name: "Ophthalmoscope", category: "Medical / Stims", totalNeeded: 1, mustBeFir: true, usedFor: ["Private Clinic (THICC Items Case!)"], wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Ophthalmoscope" },
  { id: "item_gasan", name: "Gas Analyzer", category: "Electronics / Tech", totalNeeded: 3, mustBeFir: true, usedFor: ["Sanitary Standards Pt.1 (1)", "Sanitary Standards Pt.2 (2)"], wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Gas_analyzer" },
  { id: "item_flashdrive", name: "Secure Flash Drive", category: "Electronics / Tech", totalNeeded: 5, mustBeFir: true, usedFor: ["What's on the Flash Drive? (2)", "Shady Business (3)"], wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Secure_Flash_drive" },
  { id: "item_gpu", name: "Graphics Card (GPU)", category: "Electronics / Tech", totalNeeded: 3, mustBeFir: true, usedFor: ["Farming Pt.4 (3 FiR)", "Bitcoin Farm (Non-FiR OK)"], wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Graphics_card" },
  { id: "item_virtex", name: "Virtex Programmable Processor", category: "Electronics / Tech", totalNeeded: 2, mustBeFir: true, usedFor: ["Lend-Lease Pt.2 (Peacekeeper)"], wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Virtex_programmable_processor" },
  { id: "item_cofdm", name: "Military COFDM Wireless Transmitter", category: "Electronics / Tech", totalNeeded: 2, mustBeFir: true, usedFor: ["Lend-Lease Pt.2 (Peacekeeper)", "Network Provider"], wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Military_COFDM_wireless_signal_transmitter" },
  { id: "item_carbattery", name: "Car Battery", category: "Electronics / Tech", totalNeeded: 4, mustBeFir: true, usedFor: ["Car Repair (Therapist)", "Vents / Falling Skies"], wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Car_battery" },
  { id: "item_sparkplug", name: "Spark Plug", category: "Electronics / Tech", totalNeeded: 4, mustBeFir: true, usedFor: ["Car Repair (Therapist)"], wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Spark_plug" },
  { id: "item_iskra", name: "Iskra Ration Pack", category: "Food / Provisions", totalNeeded: 2, mustBeFir: true, usedFor: ["Acquaintance (Jaeger)"], wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Iskra_ration_pack" },
  { id: "item_tushonka_lg", name: "Can of Beef Stew (Large)", category: "Food / Provisions", totalNeeded: 2, mustBeFir: true, usedFor: ["Acquaintance (Jaeger)"], wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Can_of_beef_stew_(Large)" },
  { id: "item_emelya", name: "Emelya Rye Croutons", category: "Food / Provisions", totalNeeded: 2, mustBeFir: true, usedFor: ["Acquaintance (Jaeger)"], wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Emelya_rye_croutons" },
  { id: "item_3m", name: "BNTI Module-3M Body Armor", category: "Gear / Weapons", totalNeeded: 1, mustBeFir: true, usedFor: ["Supplier (Skier)"], wikiUrl: "https://escapefromtarkov.fandom.com/wiki/BNTI_Module-3M_body_armor" },
  { id: "item_toz", name: "TOZ-106 20ga Shotgun", category: "Gear / Weapons", totalNeeded: 1, mustBeFir: true, usedFor: ["Supplier (Skier)"], wikiUrl: "https://escapefromtarkov.fandom.com/wiki/TOZ-106_20ga_bolt-action_shotgun" },
  { id: "item_thermite", name: "Can of Thermite", category: "Tools / Case Barters", totalNeeded: 2, mustBeFir: false, usedFor: ["Ammo Case Barter (Mechanic LL1)"], wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Can_of_thermite" },
  { id: "item_eagle", name: "Gunpowder \"Eagle\"", category: "Tools / Case Barters", totalNeeded: 2, mustBeFir: false, usedFor: ["Ammo Case Barter (Mechanic LL1)"], wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Gunpowder_%22Eagle%22" },
  { id: "item_paracord", name: "Paracord", category: "Tools / Case Barters", totalNeeded: 12, mustBeFir: false, usedFor: ["S I C C Pouch Barter (Jaeger LL4 - 12x)"], wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Paracord" },
  { id: "item_ducttape", name: "Duct Tape", category: "Tools / Case Barters", totalNeeded: 15, mustBeFir: false, usedFor: ["S I C C Pouch Barter (Jaeger LL4 - 15x)"], wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Duct_tape" },
  { id: "item_instape", name: "Insulating Tape", category: "Tools / Case Barters", totalNeeded: 15, mustBeFir: false, usedFor: ["S I C C Pouch Barter (Jaeger LL4 - 15x)"], wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Insulating_tape" },
  { id: "item_nails", name: "Pack of Nails", category: "Tools / Case Barters", totalNeeded: 15, mustBeFir: false, usedFor: ["S I C C Pouch Barter (Jaeger LL4 - 15x)"], wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Pack_of_nails" },
  { id: "item_fcond", name: "Fuel Conditioner", category: "Tools / Case Barters", totalNeeded: 4, mustBeFir: true, usedFor: ["The Blood of War Pt.2 (Ragman)"], wikiUrl: "https://escapefromtarkov.fandom.com/wiki/Fuel_conditioner" }
];
