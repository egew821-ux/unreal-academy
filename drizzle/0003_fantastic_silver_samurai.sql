CREATE TABLE `admin_content` (
	`id` int AUTO_INCREMENT NOT NULL,
	`contentKey` varchar(128) NOT NULL,
	`payload` text NOT NULL,
	`updatedBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `admin_content_id` PRIMARY KEY(`id`),
	CONSTRAINT `admin_content_contentKey_unique` UNIQUE(`contentKey`)
);
--> statement-breakpoint
ALTER TABLE `admin_content` ADD CONSTRAINT `admin_content_updatedBy_users_id_fk` FOREIGN KEY (`updatedBy`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;