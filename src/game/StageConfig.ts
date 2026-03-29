/**
 * Stage Configuration
 * Defines fixed opponents for each stage (10 per stage)
 * All names match exactly with questions.json guest names
 */

export const STAGE_CONFIG = [
  // Tier 1
  [
    "Brian Chesky",
    "Ben Horowitz",
    "Elena Verna",
    "Brian Balfour",
    "Seth Godin",
    "Jake Knapp + John Zeratsky",
    "Stewart Butterfield",
    "Tobi Lutke",
    "Dylan Field",
    "Melanie Perkins"
  ],

  // Tier 2
  [
    "Marty Cagan",
    "Eric Ries",
    "Kim Scott",
    "Julie Zhuo",
    "Geoffrey Moore",
    "Annie Duke",
    "Roger Martin",
    "Richard Rumelt",
    "Nancy Duarte",
    "Teresa Torres"
  ],

  // Tier 3
  [
    "Shreyas Doshi",
    "Gibson Biddle",
    "Ken Norton",
    "April Dunford",
    "Casey Winters",
    "Hamilton Helmer",
    "Nir Eyal",
    "Scott Belsky",
    "Ivan Zhao",
    "Karri Saarinen"
  ],

  // Tier 4
  [
    "Bret Taylor",
    "Mike Krieger",
    "Drew Houston",
    "Guillermo Rauch",
    "Howie Liu",
    "Uri Levine",
    "Matt Mullenweg",
    "Kevin Weil",
    "Gustav Söderström",
    "Jason Fried"
  ],

  // Tier 5
  [
    "Camille Fournier",
    "Bill Carr",
    "Bob Moesta",
    "Claire Hughes Johnson",
    "Will Larson",
    "Molly Graham",
    "Katie Dill",
    "Todd Jackson",
    "Jerry Colonna",
    "Deb Liu"
  ],

  // Tier 6
  [
    "Andy Raskin",
    "Dan Shipper",
    "Lulu Cheng Meservey",
    "Wes Kao",
    "Kristen Berman",
    "Julian Shapiro",
    "Patrick Campbell",
    "Jason Lemkin",
    "Pete Kazanjy",
    "Ryan Hoover"
  ],

  // Tier 7
  [
    "Amjad Masad",
    "Logan Kilpatrick",
    "Nick Turley",
    "Varun Mohan",
    "Anton Osika",
    "Scott Wu",
    "Michael Truell",
    "Rahul Vohra",
    "David Singleton",
    "Aparna Chennapragada"
  ],

  // Tier 8
  [
    "Bob Baxley",
    "John Cutler",
    "Itamar Gilad",
    "Janna Bastow",
    "Nicole Forsgren",
    "Heidi Helfand",
    "Petra Wille",
    "Matt LeMay",
    "Donna Lichaw",
    "Christina Wodtke"
  ]
];

export const STAGE_NAME_ALIASES: Record<string, string> = {
  "Cameron Adams": "Cam Adams",
  "Georgiana Laudi": "Gia Laudi",
  "Jeanne DeWitt Grosser": "Jeanne Grosser",
  "Jessica Lachs": "Jess Lachs",
  "Yuhki Yamashita": "Yuhki Yamashata",
  "Alex Hardiman": "Alex Hardimen",
  "Mike Maples, Jr.": "Mike Maples Jr",
  "Dr. Fei-Fei Li": "Dr. Fei Fei Li",
  "Jason Lemkin": "Jason M Lemkin",
  "Keith Coleman": "Keith Coleman & Jay Baxter",
  "Gustav Söderström": "Gustav Söderström",
  "Shreya Shankar": "Hamel Husain & Shreya Shankar",
  "John Zeratsky": "Jake Knapp + John Zeratsky"
};

/**
 * Get opponents for a specific stage (1-indexed)
 */
export function getStageOpponents(stageNumber: number): string[] {
  const index = stageNumber - 1;
  if (index < 0 || index >= STAGE_CONFIG.length) {
    console.warn(`Invalid stage number: ${stageNumber}`);
    return [];
  }
  return STAGE_CONFIG[index];
}

/**
 * Get total number of stages
 */
export function getTotalStages(): number {
  return STAGE_CONFIG.length;
}

/**
 * Get the tier number for a guest by name (1-indexed)
 */
export function getGuestTier(guestName: string): number {
  for (let tierIndex = 0; tierIndex < STAGE_CONFIG.length; tierIndex++) {
    const tier = STAGE_CONFIG[tierIndex];
    if (tier.includes(guestName)) {
      return tierIndex + 1;
    }
  }
  console.warn(`Guest "${guestName}" not found in StageConfig`);
  return 1;
}
