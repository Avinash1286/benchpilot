CREATE TABLE `case_snapshots` (
	`session_id` text NOT NULL,
	`case_id` text NOT NULL,
	`revision` integer NOT NULL,
	`seed_version` integer NOT NULL,
	`state_json` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	PRIMARY KEY(`session_id`, `case_id`)
);
--> statement-breakpoint
CREATE INDEX `idx_case_snapshots_updated_at` ON `case_snapshots` (`updated_at`);--> statement-breakpoint
CREATE TABLE `tool_calls` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`tool_name` text NOT NULL,
	`created_at_ms` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tool_calls_session_time` ON `tool_calls` (`session_id`,`created_at_ms`);