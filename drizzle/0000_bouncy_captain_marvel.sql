CREATE TABLE `enquiries` (
	`reference` text PRIMARY KEY NOT NULL,
	`submitted_utc` text NOT NULL,
	`customer_name` text NOT NULL,
	`phone` text NOT NULL,
	`delivery_city` text NOT NULL,
	`order_type` text NOT NULL,
	`coconuts` integer NOT NULL,
	`business` text,
	`frequency` text,
	`event_date` text,
	`notes` text,
	`status` text DEFAULT 'New' NOT NULL
);
