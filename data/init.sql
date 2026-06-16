-- Docker MySQL initialization (database + user created by env vars)
-- Django migrations create tables; this ensures charset is set.

CREATE DATABASE IF NOT EXISTS wastemanagementdatabase
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
