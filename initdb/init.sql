-- Adminer 5.3.0 MySQL 9.4.0 dump

SET NAMES utf8;
SET time_zone = '+00:00';
SET foreign_key_checks = 0;
SET sql_mode = 'NO_AUTO_VALUE_ON_ZERO';

SET NAMES utf8mb4;

DROP DATABASE IF EXISTS `life_app`;
CREATE DATABASE `life_app` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `life_app`;

DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `login` varchar(20) COLLATE utf8mb4_general_ci NOT NULL,
  `password_hash` varchar(60) COLLATE utf8mb4_general_ci NOT NULL,
  `uuid_user` varchar(36) COLLATE utf8mb4_general_ci NOT NULL,
  `date` varchar(35) COLLATE utf8mb4_general_ci NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
TRUNCATE `users`;

DROP TABLE IF EXISTS `chats`;
CREATE TABLE `chats` (
  `chat_id` int NOT NULL AUTO_INCREMENT PRIMARY KEY
) ENGINE=InnoDB;
TRUNCATE `chats`;

DROP TABLE IF EXISTS `messages`;
CREATE TABLE `messages` (
  `id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `chat_id` int NOT NULL,
  `sender_id` int NOT NULL,
  `message` varchar(1000) COLLATE 'utf8mb4_general_ci' NOT NULL,
  `created` timestamp NOT NULL ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (chat_id) REFERENCES chats(chat_id)
) ENGINE=InnoDB COLLATE 'utf8mb4_general_ci';
TRUNCATE `messages`;

CREATE USER 'reader'@'%' IDENTIFIED BY 'scp173'; /* Don`t forget change password in prod (For me) */
GRANT SELECT ON life_app.* TO 'reader'@'%';

FLUSH PRIVILEGES;
-- 2025-08-21 11:43:16 UTC
