/** Prepares the database once when the server starts. Set AUTO_SETUP=off to do it by hand with npm run db:migrate. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NEXT_PHASE === "phase-production-build" || process.env.AUTO_SETUP === "off") return;
  const { setup } = await import("./db/setup");
  await setup().catch((e) => console.error("The database is not ready. Check the database settings, then restart the app.", e));
}
