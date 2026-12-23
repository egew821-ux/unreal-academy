CREATE TABLE `learner_lesson_progress` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`lessonId` varchar(128) NOT NULL,
	`progress` int NOT NULL DEFAULT 0,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `learner_lesson_progress_id` PRIMARY KEY(`id`),
	CONSTRAINT `learner_lesson_progress_user_lesson_idx` UNIQUE(`userId`,`lessonId`)
);
--> statement-breakpoint
ALTER TABLE `learner_lesson_progress` ADD CONSTRAINT `learner_lesson_progress_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;