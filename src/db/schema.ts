import { boolean, customType, index, integer, jsonb, pgTable, primaryKey, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer }>({ dataType: () => "bytea" });
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export type Address = { line1: string; line2?: string; city: string; state: string; pincode: string };

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(), // always lower case
  phone: text("phone").notNull().default(""),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ["customer", "admin"] }).notNull().default("customer"),
  address: jsonb("address").$type<Address>(),
  createdAt: createdAt(),
});

/** id is the SHA-256 of the cookie token, so a leaked table cannot be used to sign in. */
export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
}, (t) => [index("sessions_user_idx").on(t.userId)]);

export const passwordResets = pgTable("password_resets", {
  id: text("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
});

export const books = pgTable("books", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  code: text("code").unique(), // publisher's book code, e.g. SA101
  title: text("title").notNull(),
  series: text("series").notNull(), // slug from lib/catalogue
  standard: integer("standard").notNull(), // 1 to 12
  exam: text("exam").notNull().default(""), // SSC, HSC, NEET, JEE, MHT-CET
  subject: text("subject").notNull().default(""), // blank when the book is not for one subject
  medium: text("medium").notNull().default(""),
  isbn: text("isbn").notNull().default(""),
  edition: text("edition").notNull().default(""),
  pages: integer("pages"),
  mrp: integer("mrp").notNull(), // paise
  price: integer("price").notNull(), // paise
  stock: integer("stock").notNull().default(0),
  description: text("description").notNull().default(""),
  highlights: jsonb("highlights").$type<string[]>().notNull().default([]),
  contents: jsonb("contents").$type<string[]>().notNull().default([]),
  coverUrl: text("cover_url"),
  samplePdfUrl: text("sample_pdf_url"),
  samplePages: jsonb("sample_pages").$type<string[]>().notNull().default([]),
  featured: boolean("featured").notNull().default(false),
  comingSoon: boolean("coming_soon").notNull().default(false),
  active: boolean("active").notNull().default(true),
  createdAt: createdAt(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("books_browse_idx").on(t.active, t.standard, t.series), index("books_subject_idx").on(t.subject)]);

export const wishlists = pgTable("wishlists", {
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  bookId: integer("book_id").notNull().references(() => books.id, { onDelete: "cascade" }),
}, (t) => [primaryKey({ columns: [t.userId, t.bookId] })]);

export const ORDER_STATUSES = ["pending", "confirmed", "packed", "shipped", "delivered", "cancelled"] as const;
export const PAYMENT_STATUSES = ["unpaid", "paid", "refunded"] as const;

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  number: text("number").notNull().unique(),
  accessKey: text("access_key").notNull(), // lets a guest open the order from their link
  userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  address: jsonb("address").$type<Address>().notNull(),
  subtotal: integer("subtotal").notNull(),
  shipping: integer("shipping").notNull(),
  total: integer("total").notNull(),
  paymentMethod: text("payment_method", { enum: ["razorpay", "cod"] }).notNull(),
  paymentStatus: text("payment_status", { enum: PAYMENT_STATUSES }).notNull().default("unpaid"),
  status: text("status", { enum: ORDER_STATUSES }).notNull().default("pending"),
  stockHeld: boolean("stock_held").notNull().default(true),
  rzpOrderId: text("rzp_order_id"),
  rzpPaymentId: text("rzp_payment_id"),
  courier: text("courier").notNull().default(""),
  trackingNo: text("tracking_no").notNull().default(""),
  createdAt: createdAt(),
}, (t) => [index("orders_user_idx").on(t.userId), index("orders_created_idx").on(t.createdAt), uniqueIndex("orders_rzp_idx").on(t.rzpOrderId)]);

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  bookId: integer("book_id").references(() => books.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  price: integer("price").notNull(),
  qty: integer("qty").notNull(),
}, (t) => [index("order_items_order_idx").on(t.orderId)]);

export const orderEvents = pgTable("order_events", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  internal: boolean("internal").notNull().default(false),
  createdAt: createdAt(),
}, (t) => [index("order_events_order_idx").on(t.orderId)]);

export const banners = pgTable("banners", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(), // text after | is highlighted
  subtitle: text("subtitle").notNull().default(""),
  ctaLabel: text("cta_label").notNull().default("Shop now"),
  ctaHref: text("cta_href").notNull().default("/books"),
  cta2Label: text("cta2_label").notNull().default(""),
  cta2Href: text("cta2_href").notNull().default(""),
  art: text("art", { enum: ["covers", "stack"] }).notNull().default("covers"),
  theme: text("theme", { enum: ["sky", "sun", "coral", "leaf"] }).notNull().default("sky"),
  mascot: text("mascot").notNull().default("backpack"),
  imageUrl: text("image_url"), // full-bleed artwork replaces the built-in layout
  sort: integer("sort").notNull().default(0),
  active: boolean("active").notNull().default(true),
});

export const ENQUIRY_STATUSES = ["new", "contacted", "quoted", "won", "closed"] as const;
export const enquiries = pgTable("enquiries", {
  id: serial("id").primaryKey(),
  kind: text("kind", { enum: ["bulk", "contact"] }).notNull(),
  organisation: text("organisation").notNull().default(""),
  orgType: text("org_type").notNull().default(""),
  name: text("name").notNull(),
  phone: text("phone").notNull().default(""),
  email: text("email").notNull(),
  city: text("city").notNull().default(""),
  copies: integer("copies"),
  interests: jsonb("interests").$type<string[]>().notNull().default([]),
  message: text("message").notNull().default(""),
  status: text("status", { enum: ENQUIRY_STATUSES }).notNull().default("new"),
  notes: text("notes").notNull().default(""),
  createdAt: createdAt(),
}, (t) => [index("enquiries_created_idx").on(t.createdAt)]);

export const settings = pgTable("settings", { key: text("key").primaryKey(), value: text("value").notNull() });

/** Uploaded covers, banners and sample pages. Kept in Postgres so any host works without extra storage. */
export const files = pgTable("files", {
  id: text("id").primaryKey(),
  mime: text("mime").notNull(),
  data: bytea("data").notNull(),
  createdAt: createdAt(),
});

export type Book = typeof books.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type Banner = typeof banners.$inferSelect;
export type User = typeof users.$inferSelect;
