import { boolean, customType, datetime, index, int, mysqlTable, primaryKey, text, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

/* Works on MySQL 8 and on MariaDB, which many hosts (Hostinger among them) run as "MySQL". */
const blob = customType<{ data: Buffer }>({ dataType: () => "mediumblob" });
/** MariaDB hands JSON back as text and MySQL as an object, so accept both. */
const json = <T>(name: string) => customType<{ data: T; driverData: string }>({ dataType: () => "json", toDriver: (v) => JSON.stringify(v), fromDriver: (v: unknown) => (typeof v === "string" ? JSON.parse(v) : v) as T })(name);
/** Ids and keys, compared exactly: the usual text columns ignore upper and lower case. */
const key = customType<{ data: string }>({ dataType: () => "varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin" });
const str = (name: string, length = 255) => varchar(name, { length });
const id = () => int("id").autoincrement().primaryKey();
const list = (name: string) => json<string[]>(name).notNull().$defaultFn(() => []);
/** Always UTC, whatever the database server's own time zone is. */
const when = (name: string) => datetime(name, { fsp: 3 });
const createdAt = () => when("created_at").notNull().$defaultFn(() => new Date());

export type Address = { line1: string; line2?: string; city: string; state: string; pincode: string };

export const users = mysqlTable("users", {
  id: id(),
  name: str("name").notNull(),
  email: str("email", 200).notNull().unique(), // always lower case
  phone: str("phone").notNull().default(""),
  passwordHash: str("password_hash").notNull(),
  role: varchar("role", { length: 20, enum: ["customer", "admin"] }).notNull().default("customer"),
  address: json<Address>("address"),
  createdAt: createdAt(),
});

/** id is the SHA-256 of the cookie token, so a leaked table cannot be used to sign in. */
export const sessions = mysqlTable("sessions", {
  id: key("id").primaryKey(),
  userId: int("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: when("expires_at").notNull(),
}, (t) => [index("sessions_user_idx").on(t.userId)]);

export const passwordResets = mysqlTable("password_resets", {
  id: key("id").primaryKey(),
  userId: int("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: when("expires_at").notNull(),
});

export const rateLimits = mysqlTable("rate_limits", {
  key: key("key").primaryKey(),
  count: int("count").notNull(),
  resetAt: when("reset_at").notNull(),
});

export const books = mysqlTable("books", {
  id: id(),
  slug: str("slug", 200).notNull().unique(),
  code: str("code", 191).unique(), // publisher's book code, e.g. SA101
  title: str("title").notNull(),
  series: str("series").notNull(), // slug from lib/catalogue
  standard: int("standard").notNull(), // 1 to 12
  exam: str("exam").notNull().default(""), // SSC, HSC, NEET, JEE, MHT-CET
  subject: str("subject").notNull().default(""), // blank when the book is not for one subject
  medium: str("medium").notNull().default(""),
  isbn: str("isbn").notNull().default(""),
  edition: str("edition").notNull().default(""),
  pages: int("pages"),
  mrp: int("mrp").notNull(), // paise
  price: int("price").notNull(), // paise
  stock: int("stock").notNull().default(0),
  description: text("description").notNull().$defaultFn(() => ""),
  highlights: list("highlights"),
  contents: list("contents"),
  coverUrl: str("cover_url", 500),
  samplePdfUrl: str("sample_pdf_url", 500),
  samplePages: list("sample_pages"),
  featured: boolean("featured").notNull().default(false),
  comingSoon: boolean("coming_soon").notNull().default(false),
  active: boolean("active").notNull().default(true),
  createdAt: createdAt(),
  updatedAt: when("updated_at").notNull().$defaultFn(() => new Date()),
}, (t) => [index("books_browse_idx").on(t.active, t.standard, t.series), index("books_subject_idx").on(t.subject)]);

export const wishlists = mysqlTable("wishlists", {
  userId: int("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  bookId: int("book_id").notNull().references(() => books.id, { onDelete: "cascade" }),
}, (t) => [primaryKey({ columns: [t.userId, t.bookId] })]);

export const ORDER_STATUSES = ["pending", "confirmed", "packed", "shipped", "delivered", "cancelled"] as const;
export const PAYMENT_STATUSES = ["unpaid", "paid", "refunded"] as const;

export const orders = mysqlTable("orders", {
  id: id(),
  number: str("number").notNull().unique(),
  accessKey: key("access_key").notNull(), // lets a guest open the order from their link
  userId: int("user_id").references(() => users.id, { onDelete: "set null" }),
  name: str("name").notNull(),
  email: str("email", 200).notNull(),
  phone: str("phone").notNull(),
  address: json<Address>("address").notNull(),
  subtotal: int("subtotal").notNull(),
  shipping: int("shipping").notNull(),
  total: int("total").notNull(),
  paymentMethod: varchar("payment_method", { length: 20, enum: ["razorpay", "cod"] }).notNull(),
  paymentStatus: varchar("payment_status", { length: 20, enum: PAYMENT_STATUSES }).notNull().default("unpaid"),
  status: varchar("status", { length: 20, enum: ORDER_STATUSES }).notNull().default("pending"),
  stockHeld: boolean("stock_held").notNull().default(true),
  rzpOrderId: key("rzp_order_id"),
  rzpPaymentId: key("rzp_payment_id"),
  courier: str("courier").notNull().default(""),
  trackingNo: str("tracking_no").notNull().default(""),
  createdAt: createdAt(),
}, (t) => [index("orders_user_idx").on(t.userId), index("orders_created_idx").on(t.createdAt), uniqueIndex("orders_rzp_idx").on(t.rzpOrderId)]);

export const orderItems = mysqlTable("order_items", {
  id: id(),
  orderId: int("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  bookId: int("book_id").references(() => books.id, { onDelete: "set null" }),
  title: str("title").notNull(),
  price: int("price").notNull(),
  qty: int("qty").notNull(),
}, (t) => [index("order_items_order_idx").on(t.orderId)]);

export const orderEvents = mysqlTable("order_events", {
  id: id(),
  orderId: int("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  label: str("label").notNull(),
  internal: boolean("internal").notNull().default(false),
  createdAt: createdAt(),
}, (t) => [index("order_events_order_idx").on(t.orderId)]);

export const banners = mysqlTable("banners", {
  id: id(),
  title: str("title").notNull(), // text after | is highlighted
  subtitle: str("subtitle").notNull().default(""),
  ctaLabel: str("cta_label").notNull().default("Shop now"),
  ctaHref: str("cta_href", 500).notNull().default("/books"),
  cta2Label: str("cta2_label").notNull().default(""),
  cta2Href: str("cta2_href", 500).notNull().default(""),
  art: varchar("art", { length: 20, enum: ["covers", "stack"] }).notNull().default("covers"),
  theme: varchar("theme", { length: 20, enum: ["sky", "sun", "coral", "leaf"] }).notNull().default("sky"),
  mascot: str("mascot").notNull().default("backpack"),
  imageUrl: str("image_url", 500), // full-bleed artwork replaces the built-in layout
  sort: int("sort").notNull().default(0),
  active: boolean("active").notNull().default(true),
});

export const ENQUIRY_STATUSES = ["new", "contacted", "quoted", "won", "closed"] as const;
export const enquiries = mysqlTable("enquiries", {
  id: id(),
  kind: varchar("kind", { length: 20, enum: ["bulk", "contact"] }).notNull(),
  organisation: str("organisation").notNull().default(""),
  orgType: str("org_type").notNull().default(""),
  name: str("name").notNull(),
  phone: str("phone").notNull().default(""),
  email: str("email", 200).notNull(),
  city: str("city").notNull().default(""),
  copies: int("copies"),
  interests: list("interests"),
  message: text("message").notNull().$defaultFn(() => ""),
  status: varchar("status", { length: 20, enum: ENQUIRY_STATUSES }).notNull().default("new"),
  notes: text("notes").notNull().$defaultFn(() => ""),
  createdAt: createdAt(),
}, (t) => [index("enquiries_created_idx").on(t.createdAt)]);

export const settings = mysqlTable("settings", { key: key("key").primaryKey(), value: text("value").notNull() });

/** Uploaded covers, banners and sample pages, in pieces of 1 MB because hosts limit the size of one database message. */
export const files = mysqlTable("files", {
  id: key("id").notNull(),
  part: int("part").notNull(),
  mime: str("mime").notNull(),
  data: blob("data").notNull(),
  createdAt: createdAt(),
}, (t) => [primaryKey({ columns: [t.id, t.part] })]);

export type Book = typeof books.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type Banner = typeof banners.$inferSelect;
export type User = typeof users.$inferSelect;
