-- Optional MySQL schema reference for Smart Contact Management System.
-- Hibernate (ddl-auto=update) automatically creates/updates these tables on startup.

CREATE DATABASE IF NOT EXISTS scm_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE scm_db;

CREATE TABLE IF NOT EXISTS users (
    user_id        VARCHAR(36)  NOT NULL,
    name           VARCHAR(100) NOT NULL,
    email          VARCHAR(150) NOT NULL,
    password       VARCHAR(255) NOT NULL,
    about          TEXT         NULL,
    phone_number   VARCHAR(20)  NULL,
    enabled        BOOLEAN      NOT NULL DEFAULT TRUE,
    provider       VARCHAR(20)  NOT NULL DEFAULT 'SELF',
    created_at     DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (user_id),
    UNIQUE KEY uk_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS user_roles (
    user_user_id   VARCHAR(36)  NOT NULL,
    role_list      VARCHAR(50)  NOT NULL,
    CONSTRAINT fk_user_roles_user
        FOREIGN KEY (user_user_id) REFERENCES users (user_id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS contacts (
    id             VARCHAR(36)  NOT NULL,
    name           VARCHAR(120) NOT NULL,
    email          VARCHAR(150) NOT NULL,
    phone_number   VARCHAR(25)  NOT NULL,
    address        VARCHAR(255) NULL,
    description    TEXT         NULL,
    favourite      BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at     DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at     DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    user_id        VARCHAR(36)  NOT NULL,
    PRIMARY KEY (id),
    KEY idx_contacts_user_name (user_id, name),
    KEY idx_contacts_user_email (user_id, email),
    CONSTRAINT fk_contacts_user
        FOREIGN KEY (user_id) REFERENCES users (user_id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
