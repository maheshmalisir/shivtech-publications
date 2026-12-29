import { createHmac } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";

const ADMIN = { email: "admin@example.com", password: process.env.ADMIN_PASSWORD ?? "admin-test-123" };
const hmac = (k: string, s: string) => createHmac("sha256", k).update(s).digest("hex");
const uniq = () => Math.random().toString(36).slice(2, 9);

async function addToCart(page: Page, slug: string, qty = 1) {
  await page.goto(`/books/${slug}`);
  for (let i = 1; i < qty; i++) await page.getByRole("button", { name: "One more" }).click();
  await page.getByRole("button", { name: "Add to cart" }).first().click();
  await expect(page.getByText(/^Added to cart/)).toBeVisible();
}
async function fillCheckout(page: Page, email = `buyer-${uniq()}@example.com`) {
  await page.goto("/checkout");
  await page.getByLabel("Full name").fill("Asha Patil");
  await page.getByLabel("Mobile number").fill("+91 98765 43210");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Flat, building and street").fill("12 Tilak Road");
  await page.getByLabel("PIN code").fill("411030");
  await page.getByLabel("City or town").fill("Pune");
}
/** Replaces Razorpay's hosted script with one that answers the way the real window does. */
async function fakeWindow(page: Page, mode: "pay" | "close" | "forge") {
  await page.exposeFunction("signFor", (o: string, p: string) => hmac(mode === "forge" ? "wrong" : "rzp_test_secret", `${o}|${p}`));
  await page.route("https://checkout.razorpay.com/**", (r) => r.fulfill({ contentType: "text/javascript", body: `
    window.Razorpay = class { constructor(o){this.o=o} async open(){ const o=this.o; if (${mode === "close"}) return o.modal.ondismiss();
      const p="pay_auth_"+o.order_id; o.handler({razorpay_order_id:o.order_id, razorpay_payment_id:p, razorpay_signature: await window.signFor(o.order_id,p)}); } }` }));
}
async function admin(page: Page) {
  await page.goto("/login?next=/admin");
  await page.getByLabel("Email").fill(ADMIN.email); await page.getByLabel("Password").fill(ADMIN.password);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
}
const stockOf = async (page: Page, title: string) => { await page.goto(`/admin/books?q=${encodeURIComponent(title)}`); return Number(await page.getByLabel(`Stock of ${title}`, { exact: true }).inputValue()); };

test("home to search to book @phone", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const box = page.getByRole("combobox", { name: "Search books" }).filter({ visible: true });
  await box.fill("neet 12");
  await page.getByRole("option", { name: /Shiv Sanjivani NEET Std. 12/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Shiv Sanjivani NEET Std. 12");
});

test("filters narrow the catalogue and survive a reload", async ({ page }) => {
  await page.goto("/books");
  await expect(page.getByRole("status").filter({ hasText: "22 books" })).toBeVisible();
  await page.getByRole("checkbox", { name: "Shiv Aarambh" }).check();
  await expect(page.getByRole("status").filter({ hasText: "8 books" })).toBeVisible();
  await page.getByRole("checkbox", { name: "In stock only" }).check();
  await expect(page.getByRole("status").filter({ hasText: "4 books" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("checkbox", { name: "Shiv Aarambh" })).toBeChecked();
});

test("coming soon books cannot be bought", async ({ page, request }) => {
  await page.goto("/books/shiv-arohan-jee-std-12");
  await expect(page.getByText("We are preparing this book")).toBeVisible();
  await expect(page.getByRole("button", { name: "Buy now" })).toHaveCount(0);
  const all = await (await request.post("/api/cart", { data: { ids: Array.from({ length: 60 }, (_, i) => i + 1) } })).json() as { id: number; comingSoon: boolean }[];
  const soon = all.find((b) => b.comingSoon)!;
  expect((await (await request.post("/api/cart", { data: { lines: [{ id: soon.id, qty: 1 }] } })).json()).items).toEqual([]);
});

test("cash on delivery, tracking, packing and shipping @phone", async ({ page, browser }, info) => {
  const title = info.project.name === "phone" ? "Shiv Prayaas HSC Std. 12" : "Shiv Prayaas HSC Std. 11";
  const a = await (await browser.newContext()).newPage(); await admin(a);
  const before = await stockOf(a, title);
  await addToCart(page, title.toLowerCase().replaceAll(".", "").replaceAll(" ", "-"), 2);
  await fillCheckout(page);
  await page.getByLabel("PIN code").fill("12");
  await page.getByText("Cash on delivery", { exact: true }).click();
  await page.getByRole("button", { name: "Place order" }).click();
  await expect(page.getByText("Enter a 6 digit PIN code")).toBeVisible();
  await expect(page.getByLabel("Full name")).toHaveValue("Asha Patil");
  await page.getByLabel("PIN code").fill("411030");
  await page.getByRole("button", { name: "Place order" }).click();
  await expect(page.getByRole("heading", { name: "Thank you! Your order is confirmed" })).toBeVisible();
  await expect(page.getByText("₹700").first()).toBeVisible();
  expect(await stockOf(a, title)).toBe(before - 2);
  const number = (await page.getByText(/^Order ST/).textContent())!.replace("Order ", "");

  const stranger = await (await browser.newContext()).newPage();
  expect((await stranger.goto(`/order/${number}`))!.status()).toBe(404);
  await stranger.goto("/track");
  await stranger.getByLabel("Order number").fill(number.toLowerCase()); await stranger.getByLabel(/Mobile number/).fill("9000000000");
  await stranger.getByRole("button", { name: "Find my order" }).click();
  await expect(stranger.getByText("We could not find that order")).toBeVisible();
  await stranger.getByLabel(/Mobile number/).fill("9876543210"); await stranger.getByRole("button", { name: "Find my order" }).click();
  await expect(stranger.getByText(`Order ${number}`)).toBeVisible();

  await a.goto(`/admin/orders?q=${number}`); await a.getByRole("link", { name: number }).click();
  await a.getByRole("button", { name: "Mark as packed" }).click();
  await a.getByLabel("Courier").fill("India Post"); await a.getByLabel("Tracking number").fill("EM123456789IN");
  await a.getByRole("button", { name: "Mark as shipped" }).click();
  await expect(a.getByRole("button", { name: "Mark as delivered and paid" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Your books are on the way" })).toBeVisible();
  await expect(page.getByText("EM123456789IN").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Cancel order" })).toHaveCount(0);
});

test("online payment is captured and confirmed", async ({ page }) => {
  await fakeWindow(page, "pay"); await addToCart(page, "shiv-sure-ssc-std-10"); await fillCheckout(page);
  await page.getByRole("button", { name: "Continue to payment" }).click();
  await expect(page.getByRole("heading", { name: "Thank you! Your order is confirmed" })).toBeVisible();
  await expect(page.getByText("Payment received. Order confirmed.")).toBeVisible();
  await page.goto("/cart"); await expect(page.getByText("Your cart is empty")).toBeVisible();
});

test("a forged payment is refused; the webhook then settles it once", async ({ page, request }) => {
  await fakeWindow(page, "forge"); await addToCart(page, "shiv-sure-hsc-std-12"); await fillCheckout(page);
  const sent = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/checkout"));
  await page.getByRole("button", { name: "Continue to payment" }).click();
  const oid = (await (await sent).text()).match(/order_[a-z0-9]+/)![0];
  await expect(page.getByRole("heading", { name: "We are checking your payment" })).toBeVisible();
  const body = JSON.stringify({ event: "payment.captured", payload: { payment: { entity: { id: `pay_cap_${oid}`, order_id: oid } } } });
  expect((await request.post("/api/razorpay/webhook", { data: body, headers: { "x-razorpay-signature": "bad" } })).status()).toBe(400);
  const go = () => request.post("/api/razorpay/webhook", { data: body, headers: { "Content-Type": "application/json", "x-razorpay-signature": hmac("rzp_test_hook", body) } });
  const both = await Promise.all([go(), go()]); expect(both.map((r) => r.status())).toEqual([200, 200]);
  await page.reload();
  await expect(page.getByText("Payment received. Order confirmed.")).toHaveCount(1);
});

test("closing the payment window keeps the order payable, and cancelling returns stock", async ({ page, browser }) => {
  const title = "Shiv Aarambh Biology Std. 11", a = await (await browser.newContext()).newPage(); await admin(a);
  const before = await stockOf(a, title);
  await fakeWindow(page, "close"); await addToCart(page, "shiv-aarambh-biology-std-11"); await fillCheckout(page);
  await page.getByRole("button", { name: "Continue to payment" }).click();
  await expect(page.getByRole("heading", { name: "Your order is waiting for payment" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Pay ₹344" })).toBeVisible();
  expect(await stockOf(a, title)).toBe(before - 1);
  page.on("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Cancel order" }).click();
  await expect(page.getByRole("heading", { name: "This order was cancelled" })).toBeVisible();
  expect(await stockOf(a, title)).toBe(before);
});

test("two buyers cannot both take the last copy", async ({ browser }) => {
  const title = "Shiv Aarambh Chemistry Std. 11", a = await (await browser.newContext()).newPage(); await admin(a);
  const before = await stockOf(a, title);
  const setStock = async (n: number) => { await stockOf(a, title); await a.getByLabel(`Stock of ${title}`).fill(String(n)); await a.getByRole("button", { name: "Save" }).click(); await expect.poll(() => stockOf(a, title)).toBe(n); };
  await setStock(1);
  const buyers = await Promise.all([1, 2].map(async () => { const p = await (await browser.newContext()).newPage(); await addToCart(p, "shiv-aarambh-chemistry-std-11"); await fillCheckout(p); await p.getByText("Cash on delivery", { exact: true }).click(); return p; }));
  await Promise.all(buyers.map((p) => p.getByRole("button", { name: "Place order" }).click()));
  const won = await Promise.all(buyers.map((p) => Promise.race([p.getByRole("heading", { name: /Thank you/ }).waitFor().then(() => 1), p.getByText("does not have 1 in stock").waitFor().then(() => 0)])));
  expect(won[0] + won[1]).toBe(1);
  expect(await stockOf(a, title)).toBe(0);
  await setStock(before);
});

test("account: register, wishlist sync, order history, log in again", async ({ page, browser }) => {
  const email = `user-${uniq()}@example.com`;
  await page.goto("/books/shiv-siddhi-hsc-std-11"); await page.getByRole("button", { name: "Save to wishlist", exact: true }).click();
  await page.goto("/register");
  await page.getByLabel("Full name").fill("Ravi Jadhav"); await page.getByLabel("Email").fill(email); await page.getByLabel("Mobile number").fill("9123456789"); await page.getByLabel("Password").fill("short");
  await page.getByRole("button", { name: "Create account" }).click(); await expect(page.getByText("Use at least 8 characters")).toBeVisible();
  await page.getByLabel("Password").fill("long-enough-1"); await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("heading", { name: "Hello, Ravi" })).toBeVisible();
  expect((await page.goto("/admin"))!.url()).toContain("/account");
  const p2 = await (await browser.newContext()).newPage(); await p2.goto("/login");
  await p2.getByLabel("Email").fill(email); await p2.getByLabel("Password").fill("wrong-password"); await p2.getByRole("button", { name: "Log in" }).click();
  await expect(p2.getByText("do not match")).toBeVisible();
  await p2.getByLabel("Password").fill("long-enough-1"); await p2.getByRole("button", { name: "Log in" }).click();
  await expect(p2.getByRole("heading", { name: "Hello, Ravi" })).toBeVisible();
  await p2.goto("/wishlist"); await expect(p2.getByRole("link", { name: "Shiv Siddhi HSC Std. 11" })).toBeVisible();
});

test("bulk enquiry reaches the admin @phone", async ({ page }) => {
  const org = `Vidya School ${uniq()}`;
  await page.goto("/bulk-orders");
  await page.getByLabel("School or organisation").fill(org); await page.getByLabel("City or town").fill("Nashik"); await page.getByLabel("Contact person").fill("S. Kale"); await page.getByLabel("Mobile number").fill("9988776655"); await page.getByLabel("Email").fill("office@example.com"); await page.getByLabel("Approximate copies").fill("120");
  await page.getByRole("checkbox", { name: "Shiv Sure" }).check(); await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByText("Enquiry received")).toBeVisible();
  await admin(page); await page.goto("/admin/enquiries"); await expect(page.getByRole("heading", { name: org })).toBeVisible();
});

test("admin adds a book with a cover and sample page, and it appears in Look inside", async ({ page }) => {
  const title = `Test Book ${uniq()}`;
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
  await admin(page); await page.goto("/admin/books/new");
  await page.getByLabel("Title").fill(title); await page.getByLabel("MRP (₹)").fill("200"); await page.getByLabel("Selling price (₹)").fill("250"); await page.getByLabel("Copies in stock").fill("5");
  await page.getByRole("button", { name: "Add book" }).click(); await expect(page.getByText("cannot be more than the MRP")).toBeVisible(); await expect(page.getByLabel("Title")).toHaveValue(title);
  await page.getByLabel("Selling price (₹)").fill("150");
  await page.locator("#cover").setInputFiles({ name: "c.png", mimeType: "image/png", buffer: png }); await page.locator("#sp").setInputFiles({ name: "s.png", mimeType: "image/png", buffer: png });
  await page.getByRole("button", { name: "Add book" }).click(); await expect(page.getByText(`Saved “${title}”`)).toBeVisible();
  await page.goto(`/books/${title.toLowerCase().replaceAll(" ", "-")}`); await expect(page.getByText("25% off").first()).toBeVisible(); await expect(page.getByRole("img", { name: `Cover of ${title}` }).first()).toBeVisible();
  await page.getByRole("button", { name: "Look inside" }).click(); await expect(page.getByText("Sample page 1")).toBeVisible();
  await page.goto(`/admin/books?q=${encodeURIComponent(title)}`); await page.getByRole("link", { name: title }).click(); page.on("dialog", (d) => d.accept()); await page.getByRole("button", { name: "Delete book" }).click(); await expect(page).toHaveURL(/\/admin\/books$/);
});

test("admin pages and uploads are closed to visitors", async ({ page, request }) => {
  for (const p of ["", "/orders", "/books", "/books/new", "/customers", "/banners", "/enquiries", "/settings"]) { await page.goto(`/admin${p}`); expect(page.url()).toContain("/login"); }
  expect((await request.post("/api/wishlist", { data: { id: 1, on: true } })).status()).toBe(401);
});
