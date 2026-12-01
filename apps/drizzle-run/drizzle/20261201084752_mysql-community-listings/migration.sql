CREATE TABLE `__new_community_listings` (
	`link_id` text PRIMARY KEY,
	`owner_user_id` text NOT NULL,
	`state` text NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`topic` text NOT NULL,
	`dialect` text NOT NULL,
	`orm_version` text NOT NULL,
	`kit_version` text NOT NULL,
	`guest_flavor` text NOT NULL,
	`second_dialect` text,
	`second_orm_version` text,
	`second_kit_version` text,
	`second_guest_flavor` text,
	`side_name` text,
	`second_side_name` text,
	`file_names` text NOT NULL,
	`listed_at` text NOT NULL,
	`report_count` integer DEFAULT 0 NOT NULL,
	`last_reported_at` text,
	CONSTRAINT `fk_community_listings_link_id_playground_links_id_fk` FOREIGN KEY (`link_id`) REFERENCES `playground_links`(`id`),
	CONSTRAINT `fk_community_listings_owner_user_id_users_id_fk` FOREIGN KEY (`owner_user_id`) REFERENCES `users`(`id`),
	CONSTRAINT "community_listings_state" CHECK("state" IN ('listed', 'unlisted', 'removed')),
	CONSTRAINT "community_listings_title" CHECK(length("title") BETWEEN 1 AND 160),
	CONSTRAINT "community_listings_description" CHECK("description" IS NULL OR length("description") BETWEEN 1 AND 140),
	CONSTRAINT "community_listings_topic" CHECK("topic" IN ('playground', 'bug-repros')),
	CONSTRAINT "community_listings_dialect" CHECK("dialect" IN ('postgresql', 'sqlite', 'mysql')),
	CONSTRAINT "community_listings_second_dialect" CHECK("second_dialect" IS NULL OR "second_dialect" IN ('postgresql', 'sqlite', 'mysql')),
	CONSTRAINT "community_listings_guest_flavor" CHECK("guest_flavor" IN ('slim', 'effect')),
	CONSTRAINT "community_listings_second_guest_flavor" CHECK("second_guest_flavor" IS NULL OR "second_guest_flavor" IN ('slim', 'effect')),
	CONSTRAINT "community_listings_side_name" CHECK("side_name" IS NULL OR length("side_name") BETWEEN 1 AND 40),
	CONSTRAINT "community_listings_second_side_name" CHECK("second_side_name" IS NULL OR length("second_side_name") BETWEEN 1 AND 40),
	CONSTRAINT "community_listings_file_names" CHECK(json_valid("file_names") AND json_type("file_names") = 'array'),
	CONSTRAINT "community_listings_report_count" CHECK("report_count" >= 0)
);
--> statement-breakpoint
INSERT INTO `__new_community_listings`(`link_id`, `owner_user_id`, `state`, `title`, `description`, `topic`, `dialect`, `orm_version`, `kit_version`, `guest_flavor`, `second_dialect`, `second_orm_version`, `second_kit_version`, `second_guest_flavor`, `side_name`, `second_side_name`, `file_names`, `listed_at`, `report_count`, `last_reported_at`) SELECT `link_id`, `owner_user_id`, `state`, `title`, `description`, `topic`, `dialect`, `orm_version`, `kit_version`, `guest_flavor`, `second_dialect`, `second_orm_version`, `second_kit_version`, `second_guest_flavor`, `side_name`, `second_side_name`, `file_names`, `listed_at`, `report_count`, `last_reported_at` FROM `community_listings`;--> statement-breakpoint
DROP TABLE `community_listings`;--> statement-breakpoint
ALTER TABLE `__new_community_listings` RENAME TO `community_listings`;--> statement-breakpoint
CREATE INDEX `community_listings_visible` ON `community_listings` (`listed_at`,`link_id`) WHERE "community_listings"."state" = 'listed';--> statement-breakpoint
CREATE INDEX `community_listings_reported` ON `community_listings` (`report_count`,`last_reported_at`) WHERE "community_listings"."report_count" > 0 AND "community_listings"."state" <> 'removed';
