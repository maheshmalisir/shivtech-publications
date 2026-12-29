ALTER TABLE "banners" ADD COLUMN "cta2_label" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "banners" ADD COLUMN "cta2_href" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "banners" ADD COLUMN "art" text DEFAULT 'covers' NOT NULL;