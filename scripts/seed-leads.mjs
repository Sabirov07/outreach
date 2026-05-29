import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const now = Date.now();
const day = 86400000;

const LEADS = [
  { companyName: "Code Sphere",   industry: "Technology",  country: "Indonesia",      status: "READY",     websiteQuality: "GOOD",       priority: "HIGH",   email: "hello@codesphere.io",   website: "https://codesphere.io",   googleRating: 4.8, lastContacted: new Date(now - 0.1 * day) },
  { companyName: "Capital Flow",  industry: "Banking",     country: "Denmark",        status: "CONTACTED", websiteQuality: "OLD",        priority: "MEDIUM", email: "team@capitalflow.dk",   website: "https://capitalflow.dk",  googleRating: 4.2, lastContacted: new Date(now - 2 * day) },
  { companyName: "BioVita",       industry: "Healthcare",  country: "USA",            status: "READY",     websiteQuality: "GOOD",       priority: "MEDIUM", email: "contact@biovita.com",   website: "https://biovita.com",     googleRating: 4.6, lastContacted: new Date(now - 0.3 * day) },
  { companyName: "Market Hive",   industry: "Retail",      country: "Germany",        status: "NEW",       websiteQuality: "BAD",        priority: "LOW",    email: null,                    website: "http://markethive.de",    googleRating: 3.9, lastContacted: null },
  { companyName: "Pixel Core",    industry: "Innovation",  country: "France",         status: "CONTACTED", websiteQuality: "OLD",        priority: "HIGH",   email: "bonjour@pixelcore.fr",  website: "https://pixelcore.fr",    googleRating: 4.1, lastContacted: new Date(now - 3 * day) },
  { companyName: "Wealth Edge",   industry: "Banking",     country: "United Kingdom", status: "REPLIED",   websiteQuality: "GOOD",       priority: "HIGH",   email: "info@wealthedge.co.uk", website: "https://wealthedge.co.uk",googleRating: 4.7, lastContacted: new Date(now - 0.05 * day) },
  { companyName: "Care Bridge",   industry: "Wellness",    country: "Belgium",        status: "NEW",       websiteQuality: "NO_WEBSITE", priority: "MEDIUM", email: null,                    website: null,                      googleRating: 4.0, lastContacted: null },
  { companyName: "Trend Haven",   industry: "E-Commerce",  country: "Canada",         status: "CONTACTED", websiteQuality: "BAD",        priority: "MEDIUM", email: "sales@trendhaven.ca",   website: "http://trendhaven.ca",    googleRating: 3.7, lastContacted: new Date(now - 2 * day) },
  { companyName: "Fin Path",      industry: "Finance",     country: "Thailand",       status: "NEW",       websiteQuality: "OLD",        priority: "LOW",    email: "hi@finpath.co.th",      website: "https://finpath.co.th",   googleRating: 4.3, lastContacted: null },
  { companyName: "Data Forge",    industry: "Technology",  country: "United Kingdom", status: "REPLIED",   websiteQuality: "GOOD",       priority: "HIGH",   email: "hello@dataforge.io",    website: "https://dataforge.io",    googleRating: 4.9, lastContacted: new Date(now - 2 * day) },
  { companyName: "Pure Cart",     industry: "Retail",      country: "USA",            status: "CLIENT",    websiteQuality: "GOOD",       priority: "HIGH",   email: "team@purecart.com",     website: "https://purecart.com",    googleRating: 4.5, lastContacted: new Date(now - 5 * day) },
  { companyName: "Luminous Co",   industry: "Finance",     country: "Indonesia",      status: "NEW",       websiteQuality: "NO_WEBSITE", priority: "MEDIUM", email: null,                    website: null,                      googleRating: 3.8, lastContacted: null },
  { companyName: "DealSphere",    industry: "Technology",  country: "Australia",      status: "CONTACTED", websiteQuality: "OLD",        priority: "MEDIUM", email: "info@dealsphere.au",    website: "https://dealsphere.au",   googleRating: 4.4, lastContacted: new Date(now - 1 * day) },
  { companyName: "Eco Fund",      industry: "Finance",     country: "Italy",          status: "CLIENT",    websiteQuality: "GOOD",       priority: "HIGH",   email: "ciao@ecofund.it",       website: "https://ecofund.it",      googleRating: 4.6, lastContacted: new Date(now - 1 * day) },
  { companyName: "Inno Wave",     industry: "Innovation",  country: "Indonesia",      status: "READY",     websiteQuality: "BAD",        priority: "LOW",    email: "hello@innowave.id",     website: "http://innowave.id",      googleRating: 3.6, lastContacted: new Date(now - 0.1 * day) },
];

async function main() {
  const count = await prisma.lead.count();
  console.log(`Existing leads: ${count}`);
  const created = await prisma.lead.createMany({ data: LEADS });
  console.log(`Seeded ${created.count} sample leads.`);
  const total = await prisma.lead.count();
  console.log(`Total leads now: ${total}`);
}

main()
  .catch((e) => { console.error("SEED ERROR:", e.message); process.exit(1); })
  .finally(() => prisma.$disconnect());
