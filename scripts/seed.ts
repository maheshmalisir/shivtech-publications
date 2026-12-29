/**
 * Loads the Shivtech product catalogue. Safe to re-run: books already present (by code) are left alone, so admin edits survive.
 * Stock is a placeholder until real counts are entered in the admin.
 */
import { db, pool } from "../src/db";
import { banners, books } from "../src/db/schema";
import { seriesBy, type SeriesSlug } from "../src/lib/catalogue";
import { slugify } from "../src/lib/format";

const BESTSELLERS = ["SM301", "SA102", "SP202", "SS401", "SJ602"]; // a starting pick; change it in the admin
const STARTING_STOCK = 100;
type Row = [code: string, series: SeriesSlug, standard: number, exam: string, subject: string, pages: number, price: number, soon?: true];
const CATALOGUE: Row[] = [
  ["SA101", "shiv-aarambh", 11, "", "Physics", 230, 250], ["SA102", "shiv-aarambh", 11, "", "Chemistry", 340, 250],
  ["SA103", "shiv-aarambh", 11, "", "Maths", 210, 230], ["SA104", "shiv-aarambh", 11, "", "Biology", 342, 344],
  ["SA105", "shiv-aarambh", 12, "", "Physics", 232, 330, true], ["SA106", "shiv-aarambh", 12, "", "Chemistry", 232, 340, true],
  ["SA107", "shiv-aarambh", 12, "", "Maths", 244, 350, true], ["SA108", "shiv-aarambh", 12, "", "Biology", 266, 350, true],
  ["SP201", "shiv-prayaas", 11, "HSC", "", 344, 350], ["SP202", "shiv-prayaas", 12, "HSC", "", 322, 350],
  ["SM301", "shiv-margdarshan", 12, "HSC", "", 233, 450], ["SM302", "shiv-margdarshan", 10, "SSC", "", 322, 450],
  ["SS401", "shiv-sure", 10, "SSC", "", 242, 450], ["SS402", "shiv-sure", 12, "HSC", "", 245, 500],
  ["SD501", "shiv-siddhi", 11, "HSC", "", 324, 345], ["SD502", "shiv-siddhi", 12, "HSC", "", 345, 245],
  ["SJ601", "shiv-sanjivani", 11, "NEET", "", 445, 256], ["SJ602", "shiv-sanjivani", 12, "NEET", "", 445, 250],
  ["SR701", "shiv-sarthi", 11, "MHT-CET", "", 334, 250, true], ["SR702", "shiv-sarthi", 12, "MHT-CET", "", 344, 250, true],
  ["SA801", "shiv-arohan", 11, "JEE", "", 355, 250, true], ["SA802", "shiv-arohan", 12, "JEE", "", 366, 250, true],
];

async function main() {
  const made = await db.insert(books).values(CATALOGUE.map(([code, series, standard, exam, subject, pages, price, soon]) => {
    const s = seriesBy(series);
    const title = `${s.name} ${subject || exam} Std. ${standard}`;
    return {
      code, title, slug: slugify(title), series, standard, exam, subject, pages, mrp: price * 100, price: price * 100, stock: soon ? 0 : STARTING_STOCK, comingSoon: Boolean(soon), featured: BESTSELLERS.includes(code),
      description: `${subject ? `${subject} for Std. ${standard} Science` : `${exam} preparation for Std. ${standard}`}, from the ${s.name} series. ${s.about}`,
    };
  })).onConflictDoNothing().returning({ id: books.id });
  if (!(await db.select().from(banners).limit(1)).length) await db.insert(banners).values([
    { title: "Learning Made Simpler.|Success Made Stronger.", subtitle: "Quality educational books for school, board and entrance preparation.", ctaLabel: "Explore Our Books", ctaHref: "/series", cta2Label: "Shop Now", cta2Href: "/books", art: "stack", theme: "sky", mascot: "backpack", sort: 1 },
    { title: "Preparing for NEET?|Meet Shiv Sanjivani.", subtitle: "NEET preparation for Std. 11 and Std. 12.", ctaLabel: "See Shiv Sanjivani", ctaHref: "/series/shiv-sanjivani", theme: "coral", mascot: "hero", sort: 2 },
    { title: "Four science subjects.|Shiv Aarambh.", subtitle: "Physics, Chemistry, Maths and Biology books for JEE, NEET and MHT-CET preparation.", ctaLabel: "See Shiv Aarambh", ctaHref: "/series/shiv-aarambh", theme: "leaf", mascot: "idea", sort: 3 },
    { title: "Books for your school,|in one order.", subtitle: "Tell us the titles and copies you need and our team will send a quotation.", ctaLabel: "Request a quotation", ctaHref: "/bulk-orders", theme: "sun", mascot: "teacher", sort: 4 },
  ]);
  console.log(`${made.length} books added, ${CATALOGUE.length - made.length} already present.`);
}
main().finally(() => pool.end());
