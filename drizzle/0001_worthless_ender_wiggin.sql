CREATE TABLE `banned_users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`ticket_id` int,
	`reason` text NOT NULL,
	`banned_at` timestamp NOT NULL DEFAULT (now()),
	`permanent_ban` boolean NOT NULL DEFAULT true,
	CONSTRAINT `banned_users_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `driver_profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`cpf` varchar(14) NOT NULL,
	`phone` varchar(20) NOT NULL,
	`cnh` varchar(20) NOT NULL,
	`car_brand` varchar(100),
	`car_model` varchar(100),
	`car_plate` varchar(10),
	`car_color` varchar(50),
	`car_year` int,
	`payment_method` enum('pix','cash','card') NOT NULL,
	`document_url` text,
	`terms_accepted` boolean NOT NULL DEFAULT false,
	`terms_accepted_at` timestamp,
	`subscription_status` enum('active','inactive','expired') NOT NULL DEFAULT 'inactive',
	`subscription_paid_at` timestamp,
	`subscription_expires_at` timestamp,
	`is_available` boolean NOT NULL DEFAULT false,
	`current_latitude` varchar(50),
	`current_longitude` varchar(50),
	`average_rating` int DEFAULT 5,
	`total_ratings` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `driver_profiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `driver_profiles_cpf_unique` UNIQUE(`cpf`),
	CONSTRAINT `driver_profiles_cnh_unique` UNIQUE(`cnh`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`type` enum('account_verification','ride_available','ride_accepted','ride_started','ride_completed','rating_pending','receipt_request','ban_notice','subscription_expiring','subscription_expired') NOT NULL,
	`title` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`related_ride_id` int,
	`related_ticket_id` int,
	`push_sent` boolean DEFAULT false,
	`email_sent` boolean DEFAULT false,
	`read` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `passenger_profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`cpf` varchar(14) NOT NULL,
	`phone` varchar(20) NOT NULL,
	`payment_method` enum('pix','cash','card') NOT NULL,
	`terms_accepted` boolean NOT NULL DEFAULT false,
	`terms_accepted_at` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `passenger_profiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `passenger_profiles_cpf_unique` UNIQUE(`cpf`)
);
--> statement-breakpoint
CREATE TABLE `ratings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ride_id` int NOT NULL,
	`rater_id` int NOT NULL,
	`rated_id` int NOT NULL,
	`rater_type` enum('passenger','driver') NOT NULL,
	`stars` int NOT NULL,
	`justification` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ratings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `rides` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ride_code` varchar(8) NOT NULL,
	`passenger_id` int NOT NULL,
	`driver_id` int NOT NULL,
	`origin_address` text NOT NULL,
	`origin_latitude` varchar(50) NOT NULL,
	`origin_longitude` varchar(50) NOT NULL,
	`destination_address` text NOT NULL,
	`destination_latitude` varchar(50) NOT NULL,
	`destination_longitude` varchar(50) NOT NULL,
	`distance_km` int NOT NULL,
	`price_amount` int NOT NULL,
	`status` enum('pending','accepted','in_progress','completed','cancelled') NOT NULL DEFAULT 'pending',
	`payment_confirmed_by_passenger` boolean NOT NULL DEFAULT false,
	`payment_confirmed_by_driver` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`accepted_at` timestamp,
	`started_at` timestamp,
	`completed_at` timestamp,
	`cancelled_at` timestamp,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `rides_id` PRIMARY KEY(`id`),
	CONSTRAINT `rides_ride_code_unique` UNIQUE(`ride_code`)
);
--> statement-breakpoint
CREATE TABLE `subscription_payments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`driver_id` int NOT NULL,
	`amount` int NOT NULL,
	`paid_at` timestamp NOT NULL DEFAULT (now()),
	`valid_until` timestamp NOT NULL,
	`payment_method` varchar(50),
	`reference_code` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `subscription_payments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `support_tickets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ticket_code` varchar(12) NOT NULL,
	`ride_id` int NOT NULL,
	`reporter_id` int NOT NULL,
	`reporter_type` enum('passenger','driver') NOT NULL,
	`category` enum('payment_dispute','misconduct','low_rating_auto','other') NOT NULL,
	`description` text,
	`status` enum('open','in_analysis','resolved','banned','forwarded_authorities') NOT NULL DEFAULT 'open',
	`proof_urls` text,
	`receipt_url` text,
	`receipt_validated` boolean DEFAULT false,
	`admin_notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`resolved_at` timestamp,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `support_tickets_id` PRIMARY KEY(`id`),
	CONSTRAINT `support_tickets_ticket_code_unique` UNIQUE(`ticket_code`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','driver','passenger') NOT NULL DEFAULT 'passenger';