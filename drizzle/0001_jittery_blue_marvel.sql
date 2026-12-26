CREATE TABLE `support_requests` (
	`reference` text PRIMARY KEY NOT NULL,
	`submitted_utc` text NOT NULL,
	`topic` text NOT NULL,
	`customer_name` text NOT NULL,
	`reply_channel` text NOT NULL,
	`reply_value` text NOT NULL,
	`message` text NOT NULL,
	`order_reference` text,
	`status` text DEFAULT 'New' NOT NULL
);
