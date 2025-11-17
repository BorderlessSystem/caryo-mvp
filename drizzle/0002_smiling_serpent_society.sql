ALTER TABLE `rides` ADD `current_driver_latitude` varchar(50);--> statement-breakpoint
ALTER TABLE `rides` ADD `current_driver_longitude` varchar(50);--> statement-breakpoint
ALTER TABLE `rides` ADD `last_location_update` timestamp;--> statement-breakpoint
ALTER TABLE `rides` DROP COLUMN `updatedAt`;