-- License management tables (run once manually or via seed)
CREATE TABLE IF NOT EXISTS license_keys (
  id            VARCHAR(36)  NOT NULL PRIMARY KEY,
  `key`         VARCHAR(40)  NOT NULL UNIQUE,
  customer_name VARCHAR(200) NOT NULL,
  customer_email VARCHAR(200) NOT NULL,
  plan          VARCHAR(50)  NOT NULL DEFAULT 'pro',
  max_activations INT        NOT NULL DEFAULT 1,
  expires_at    DATETIME     NULL,
  notes         TEXT         NULL,
  revoked       TINYINT(1)   NOT NULL DEFAULT 0,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS license_activations (
  id            VARCHAR(36)  NOT NULL PRIMARY KEY,
  license_key   VARCHAR(40)  NOT NULL,
  hwid          VARCHAR(100) NOT NULL,
  token         VARCHAR(64)  NOT NULL,
  activated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_seen     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (license_key) REFERENCES license_keys(`key`) ON DELETE CASCADE,
  UNIQUE KEY uq_key_hwid (license_key, hwid)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
