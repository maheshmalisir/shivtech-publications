/** Fixed shape of the catalogue: series, classes and subjects. Books themselves live in the database. */
export type SeriesSlug = "shiv-aarambh" | "shiv-prayaas" | "shiv-margdarshan" | "shiv-sure" | "shiv-siddhi" | "shiv-sanjivani" | "shiv-sarthi" | "shiv-arohan" | "shivtech-computer-books";
export const COMPUTER: SeriesSlug = "shivtech-computer-books";

export type Series = {
  slug: SeriesSlug; name: string; group: "board" | "entrance" | "computer"; native: string; meaning: string; line: string; about: string; forWho: string; mascot: string;
  color: string; tint: string; ink: string; accent: string;
};
export const SERIES: Series[] = [
  {
    slug: "shiv-aarambh", name: "Shiv Aarambh", group: "board", native: "आरंभ", meaning: "The beginning",
    line: "JEE, NEET and MHT-CET preparation for Std. 11 and 12.",
    about: "Aarambh means beginning. This series prepares Std. 11 and 12 Science students for JEE, NEET and MHT-CET, with a separate book for Physics, Chemistry, Maths and Biology.",
    forWho: "Std. 11 and 12 Science students who want a book for each subject.",
    mascot: "backpack", color: "#0B8589", tint: "#E3F1FE", ink: "#0B3F94", accent: "#0F7BE0",
  },
  {
    slug: "shiv-prayaas", name: "Shiv Prayaas", group: "board", native: "प्रयास", meaning: "Effort",
    line: "Chapter-wise practice and board-pattern question papers.",
    about: "Prayaas means effort. This series gives students chapter-wise practice and board-pattern question papers for the HSC examination.",
    forWho: "HSC students in Std. 11 and Std. 12.",
    mascot: "hero", color: "#B71844", tint: "#FFE7ED", ink: "#A3123F", accent: "#E0244F",
  },
  {
    slug: "shiv-margdarshan", name: "Shiv Margdarshan", group: "board", native: "मार्गदर्शन", meaning: "Guidance",
    line: "Board examination preparation for Std. 10 and 12.",
    about: "Margdarshan means guidance. This series prepares students for the board examinations in Std. 10 and Std. 12.",
    forWho: "Students in Std. 10 SSC and Std. 12 HSC.",
    mascot: "teacher", color: "#5A2A92", tint: "#FDEBDD", ink: "#7A1C0C", accent: "#F05A0A",
  },
  {
    slug: "shiv-sure", name: "Shiv Sure", group: "board", native: "Sure", meaning: "Ready for the exam",
    line: "For the SSC and HSC board years.",
    about: "Shiv Sure is for students who want to walk into the SSC or HSC examination feeling ready.",
    forWho: "Students in Std. 10 SSC and Std. 12 HSC.",
    mascot: "medal", color: "#123E8C", tint: "#E6EEFB", ink: "#123E8C", accent: "#123E8C",
  },
  {
    slug: "shiv-siddhi", name: "Shiv Siddhi", group: "board", native: "सिद्धी", meaning: "Accomplishment",
    line: "HSC books for Std. 11 and 12.",
    about: "Siddhi means accomplishment. This HSC series covers both junior college years, Std. 11 and Std. 12.",
    forWho: "HSC students in Std. 11 and Std. 12.",
    mascot: "idea", color: "#C95F00", tint: "#FFF0DC", ink: "#8A4100", accent: "#C95F00",
  },
  {
    slug: "shiv-sanjivani", name: "Shiv Sanjivani", group: "entrance", native: "संजीवनी", meaning: "The healing herb",
    line: "NEET preparation for Std. 11 and 12.",
    about: "Sanjivani is the healing herb of the Ramayana, a fitting name for a series made for future doctors preparing for NEET.",
    forWho: "Std. 11 and 12 students preparing for NEET.",
    mascot: "observe", color: "#0A74B8", tint: "#E1F2FC", ink: "#075482", accent: "#0A74B8",
  },
  {
    slug: "shiv-sarthi", name: "Shiv Sarthi", group: "entrance", native: "सारथी", meaning: "The charioteer",
    line: "MHT-CET preparation for Std. 11 and 12.",
    about: "Sarthi means charioteer, the one who steers. This series is for students preparing for MHT-CET.",
    forWho: "Std. 11 and 12 students preparing for MHT-CET.",
    mascot: "tablet", color: "#8E3B12", tint: "#FBEAE0", ink: "#7A300C", accent: "#8E3B12",
  },
  {
    slug: "shiv-arohan", name: "Shiv Arohan", group: "entrance", native: "आरोहण", meaning: "The climb",
    line: "JEE preparation for Std. 11 and 12.",
    about: "Arohan means ascent. This series is for students on the climb to JEE.",
    forWho: "Std. 11 and 12 students preparing for JEE.",
    mascot: "think", color: "#4040A8", tint: "#ECECFB", ink: "#33338C", accent: "#4040A8",
  },
  {
    slug: "shivtech-computer-books", name: "Shivtech Computer Books", group: "computer", native: "संगणक", meaning: "Computers",
    line: "Computer learning from Std. 1 to Std. 10.",
    about: "Computer books for every class from Std. 1 to Std. 10, so children build digital skills a year at a time with Shiva alongside them.",
    forWho: "Schools and families teaching computers from the primary years.",
    mascot: "laptop", color: "#17863B", tint: "#E3F8E8", ink: "#11602A", accent: "#1FA347",
  },
];
export const seriesBy = (slug: string) => SERIES.find((s) => s.slug === slug) ?? SERIES[2];

export type ClassGroup = { slug: string; name: string; short: string; standards: number[]; series?: SeriesSlug; line: string; mascot: string };
export const CLASSES: ClassGroup[] = [
  { slug: "std-10-ssc", name: "Std. 10 SSC", short: "Std. 10", standards: [10], line: "Board preparation, practice and more.", mascot: "backpack" },
  { slug: "std-11-science", name: "Std. 11 Science", short: "Std. 11", standards: [11], line: "Physics, Chemistry, Maths, Biology and more.", mascot: "idea" },
  { slug: "std-12-science", name: "Std. 12 Science", short: "Std. 12", standards: [12], line: "Board and entrance preparation.", mascot: "medal" },
  { slug: "computer-books", name: "Computer Books, Std. 1 to 10", short: "Computer Std. 1–10", standards: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], series: "shivtech-computer-books", line: "Computer education for all standards.", mascot: "desk" },
];
/** The class a book belongs to in navigation. Computer books are grouped together whatever the standard. */
export const classOf = (b: { standard: number; series: string }) =>
  b.series === COMPUTER ? CLASSES[3] : CLASSES.find((c) => c.standards.includes(b.standard) && !c.series) ?? CLASSES[0];

export const SUBJECTS = ["Physics", "Chemistry", "Maths", "Biology", "Science", "English", "Marathi", "Hindi", "Social Sciences", "Computer"];
export const EXAMS = ["SSC", "HSC", "NEET", "JEE", "MHT-CET"];
export const MEDIUMS = ["English", "Marathi", "Semi-English", "Hindi"];
export const MASCOTS = ["backpack", "laptop", "sign", "music", "teacher", "observe", "think", "idea", "desk", "secure", "hero", "tablet", "medal", "books", "globe"];

export const STATES = ["Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"];
