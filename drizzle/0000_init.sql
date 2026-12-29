CREATE TABLE `banners` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`subtitle` varchar(255) NOT NULL DEFAULT '',
	`cta_label` varchar(255) NOT NULL DEFAULT 'Shop now',
	`cta_href` varchar(500) NOT NULL DEFAULT '/books',
	`cta2_label` varchar(255) NOT NULL DEFAULT '',
	`cta2_href` varchar(500) NOT NULL DEFAULT '',
	`art` varchar(20) NOT NULL DEFAULT 'covers',
	`theme` varchar(20) NOT NULL DEFAULT 'sky',
	`mascot` varchar(255) NOT NULL DEFAULT 'backpack',
	`image_url` varchar(500),
	`sort` int NOT NULL DEFAULT 0,
	`active` boolean NOT NULL DEFAULT true,
	CONSTRAINT `banners_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `books` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(200) NOT NULL,
	`code` varchar(191),
	`title` varchar(255) NOT NULL,
	`series` varchar(255) NOT NULL,
	`standard` int NOT NULL,
	`exam` varchar(255) NOT NULL DEFAULT '',
	`subject` varchar(255) NOT NULL DEFAULT '',
	`medium` varchar(255) NOT NULL DEFAULT '',
	`isbn` varchar(255) NOT NULL DEFAULT '',
	`edition` varchar(255) NOT NULL DEFAULT '',
	`pages` int,
	`mrp` int NOT NULL,
	`price` int NOT NULL,
	`stock` int NOT NULL DEFAULT 0,
	`description` text NOT NULL,
	`highlights` json NOT NULL,
	`contents` json NOT NULL,
	`cover_url` varchar(500),
	`sample_pdf_url` varchar(500),
	`sample_pages` json NOT NULL,
	`featured` boolean NOT NULL DEFAULT false,
	`coming_soon` boolean NOT NULL DEFAULT false,
	`active` boolean NOT NULL DEFAULT true,
	`created_at` datetime(3) NOT NULL,
	`updated_at` datetime(3) NOT NULL,
	CONSTRAINT `books_id` PRIMARY KEY(`id`),
	CONSTRAINT `books_slug_unique` UNIQUE(`slug`),
	CONSTRAINT `books_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `enquiries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`kind` varchar(20) NOT NULL,
	`organisation` varchar(255) NOT NULL DEFAULT '',
	`org_type` varchar(255) NOT NULL DEFAULT '',
	`name` varchar(255) NOT NULL,
	`phone` varchar(255) NOT NULL DEFAULT '',
	`email` varchar(200) NOT NULL,
	`city` varchar(255) NOT NULL DEFAULT '',
	`copies` int,
	`interests` json NOT NULL,
	`message` text NOT NULL,
	`status` varchar(20) NOT NULL DEFAULT 'new',
	`notes` text NOT NULL,
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `enquiries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `files` (
	`id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
	`part` int NOT NULL,
	`mime` varchar(255) NOT NULL,
	`data` mediumblob NOT NULL,
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `files_id_part_pk` PRIMARY KEY(`id`,`part`)
);
--> statement-breakpoint
CREATE TABLE `order_events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`order_id` int NOT NULL,
	`label` varchar(255) NOT NULL,
	`internal` boolean NOT NULL DEFAULT false,
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `order_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `order_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`order_id` int NOT NULL,
	`book_id` int,
	`title` varchar(255) NOT NULL,
	`price` int NOT NULL,
	`qty` int NOT NULL,
	CONSTRAINT `order_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `orders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`number` varchar(255) NOT NULL,
	`access_key` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
	`user_id` int,
	`name` varchar(255) NOT NULL,
	`email` varchar(200) NOT NULL,
	`phone` varchar(255) NOT NULL,
	`address` json NOT NULL,
	`subtotal` int NOT NULL,
	`shipping` int NOT NULL,
	`total` int NOT NULL,
	`payment_method` varchar(20) NOT NULL,
	`payment_status` varchar(20) NOT NULL DEFAULT 'unpaid',
	`status` varchar(20) NOT NULL DEFAULT 'pending',
	`stock_held` boolean NOT NULL DEFAULT true,
	`rzp_order_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin,
	`rzp_payment_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin,
	`courier` varchar(255) NOT NULL DEFAULT '',
	`tracking_no` varchar(255) NOT NULL DEFAULT '',
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `orders_id` PRIMARY KEY(`id`),
	CONSTRAINT `orders_number_unique` UNIQUE(`number`),
	CONSTRAINT `orders_rzp_idx` UNIQUE(`rzp_order_id`)
);
--> statement-breakpoint
CREATE TABLE `password_resets` (
	`id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
	`user_id` int NOT NULL,
	`expires_at` datetime(3) NOT NULL,
	CONSTRAINT `password_resets_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `rate_limits` (
	`key` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
	`count` int NOT NULL,
	`reset_at` datetime(3) NOT NULL,
	CONSTRAINT `rate_limits_key` PRIMARY KEY(`key`)
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
	`user_id` int NOT NULL,
	`expires_at` datetime(3) NOT NULL,
	CONSTRAINT `sessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`key` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
	`value` text NOT NULL,
	CONSTRAINT `settings_key` PRIMARY KEY(`key`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`email` varchar(200) NOT NULL,
	`phone` varchar(255) NOT NULL DEFAULT '',
	`password_hash` varchar(255) NOT NULL,
	`role` varchar(20) NOT NULL DEFAULT 'customer',
	`address` json,
	`created_at` datetime(3) NOT NULL,
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `wishlists` (
	`user_id` int NOT NULL,
	`book_id` int NOT NULL,
	CONSTRAINT `wishlists_user_id_book_id_pk` PRIMARY KEY(`user_id`,`book_id`)
);
--> statement-breakpoint
ALTER TABLE `order_events` ADD CONSTRAINT `order_events_order_id_orders_id_fk` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `order_items` ADD CONSTRAINT `order_items_order_id_orders_id_fk` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `order_items` ADD CONSTRAINT `order_items_book_id_books_id_fk` FOREIGN KEY (`book_id`) REFERENCES `books`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `orders` ADD CONSTRAINT `orders_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `password_resets` ADD CONSTRAINT `password_resets_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sessions` ADD CONSTRAINT `sessions_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `wishlists` ADD CONSTRAINT `wishlists_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `wishlists` ADD CONSTRAINT `wishlists_book_id_books_id_fk` FOREIGN KEY (`book_id`) REFERENCES `books`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `books_browse_idx` ON `books` (`active`,`standard`,`series`);--> statement-breakpoint
CREATE INDEX `books_subject_idx` ON `books` (`subject`);--> statement-breakpoint
CREATE INDEX `enquiries_created_idx` ON `enquiries` (`created_at`);--> statement-breakpoint
CREATE INDEX `order_events_order_idx` ON `order_events` (`order_id`);--> statement-breakpoint
CREATE INDEX `order_items_order_idx` ON `order_items` (`order_id`);--> statement-breakpoint
CREATE INDEX `orders_user_idx` ON `orders` (`user_id`);--> statement-breakpoint
CREATE INDEX `orders_created_idx` ON `orders` (`created_at`);--> statement-breakpoint
CREATE INDEX `sessions_user_idx` ON `sessions` (`user_id`);