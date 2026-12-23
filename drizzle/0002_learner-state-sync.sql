CREATE TABLE `learner_state` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`stateKey` varchar(64) NOT NULL,
	`payload` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `learner_state_id` PRIMARY KEY(`id`),
	CONSTRAINT `learner_state_user_key_idx` UNIQUE(`userId`,`stateKey`)
);
--> statement-breakpoint
ALTER TABLE `learner_state` ADD CONSTRAINT `learner_state_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;