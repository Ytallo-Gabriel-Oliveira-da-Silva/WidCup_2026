CREATE TABLE `admin_sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`token` varchar(256) NOT NULL,
	`ip` varchar(64),
	`userAgent` text,
	`expiresAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `admin_sessions_id` PRIMARY KEY(`id`),
	CONSTRAINT `admin_sessions_token_unique` UNIQUE(`token`)
);
--> statement-breakpoint
CREATE TABLE `app_files` (
	`id` int AUTO_INCREMENT NOT NULL,
	`platform` enum('android','ios') NOT NULL,
	`fileType` enum('apk','aab','ipa') NOT NULL,
	`filename` varchar(500) NOT NULL,
	`fileKey` varchar(500) NOT NULL,
	`fileUrl` text NOT NULL,
	`version` varchar(50),
	`size` bigint,
	`status` enum('active','archived','deleted') NOT NULL DEFAULT 'active',
	`uploadedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `app_files_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `app_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`key` varchar(100) NOT NULL,
	`value` text,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `app_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `app_settings_key_unique` UNIQUE(`key`)
);
--> statement-breakpoint
CREATE TABLE `download_stats` (
	`id` int AUTO_INCREMENT NOT NULL,
	`platform` enum('android','ios') NOT NULL,
	`fileId` int,
	`version` varchar(50),
	`ip` varchar(64),
	`userAgent` text,
	`downloadedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `download_stats_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `email_queue` (
	`id` int AUTO_INCREMENT NOT NULL,
	`waitlistId` int NOT NULL,
	`type` enum('confirmation','launch','update','announcement') NOT NULL DEFAULT 'confirmation',
	`status` enum('pending','sending','sent','error','cancelled','resent') NOT NULL DEFAULT 'pending',
	`attempts` int NOT NULL DEFAULT 0,
	`errorMsg` text,
	`sentAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `email_queue_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `system_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`level` enum('info','warning','error','critical') NOT NULL DEFAULT 'info',
	`type` enum('login','logout','register','upload','download','publish','email','system','error','security','config','backup') NOT NULL DEFAULT 'system',
	`message` text NOT NULL,
	`ip` varchar(64),
	`userAgent` text,
	`metadata` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `system_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `waitlist` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`country` varchar(100),
	`language` varchar(50),
	`ip` varchar(64),
	`source` varchar(100) DEFAULT 'landing_page',
	`status` enum('pending','confirmed','email_sent','email_error','unsubscribed') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `waitlist_id` PRIMARY KEY(`id`),
	CONSTRAINT `waitlist_email_unique` UNIQUE(`email`)
);
