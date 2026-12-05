CREATE TABLE `review_events` (
	`id` text PRIMARY KEY NOT NULL,
	`submission_id` text NOT NULL,
	`actor_id` text NOT NULL,
	`action` text NOT NULL,
	`note` text NOT NULL,
	`checklist` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `review_events_submission_idx` ON `review_events` (`submission_id`);--> statement-breakpoint
CREATE TABLE `submission_files` (
	`id` text PRIMARY KEY NOT NULL,
	`submission_id` text NOT NULL,
	`object_key` text NOT NULL,
	`name` text NOT NULL,
	`size` integer NOT NULL,
	`sha256` text NOT NULL,
	`description` text NOT NULL,
	`expected_fields` text NOT NULL,
	`report` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `files_submission_idx` ON `submission_files` (`submission_id`);--> statement-breakpoint
CREATE TABLE `submissions` (
	`id` text PRIMARY KEY NOT NULL,
	`author_id` text NOT NULL,
	`author_name` text NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`project` text NOT NULL,
	`kind` text NOT NULL,
	`license` text NOT NULL,
	`source_url` text NOT NULL,
	`keywords` text NOT NULL,
	`status` text NOT NULL,
	`report` text NOT NULL,
	`reviewer_note` text DEFAULT '' NOT NULL,
	`revision_of` text,
	`created_at` integer NOT NULL,
	`published_at` integer
);
--> statement-breakpoint
CREATE INDEX `submissions_author_idx` ON `submissions` (`author_id`);--> statement-breakpoint
CREATE INDEX `submissions_status_idx` ON `submissions` (`status`);