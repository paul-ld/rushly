-- Rushly : schéma MySQL (MySQL 8 / MariaDB 10.6+). Les dates sont en millisecondes (BIGINT), comme dans la version Node.
CREATE TABLE IF NOT EXISTS establishments (
  id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(255) NOT NULL, address VARCHAR(500) DEFAULT '',
  lat DOUBLE, lng DOUBLE, radius_m INT DEFAULT 150, geo_required TINYINT DEFAULT 0,
  settings MEDIUMTEXT NOT NULL,
  plan VARCHAR(32) DEFAULT 'pro', sub_status VARCHAR(32) DEFAULT 'unpaid', trial_ends BIGINT,
  stripe_customer VARCHAR(255), stripe_sub VARCHAR(255), created_at BIGINT, wifi_ip VARCHAR(64)
);
CREATE TABLE IF NOT EXISTS users (id INT AUTO_INCREMENT PRIMARY KEY, phone VARCHAR(128) NOT NULL UNIQUE, name VARCHAR(255) DEFAULT '', created_at BIGINT);
CREATE TABLE IF NOT EXISTS members (
  id INT AUTO_INCREMENT PRIMARY KEY, est_id INT NOT NULL, user_id INT NOT NULL,
  role VARCHAR(16) NOT NULL, post VARCHAR(255) DEFAULT '', pin_hash VARCHAR(255), favorite TINYINT DEFAULT 0, active TINYINT DEFAULT 1,
  created_at BIGINT, weekly_hours DOUBLE, UNIQUE KEY (est_id, user_id), KEY (user_id),
  FOREIGN KEY (est_id) REFERENCES establishments(id), FOREIGN KEY (user_id) REFERENCES users(id)
);
CREATE TABLE IF NOT EXISTS invites (token VARCHAR(64) PRIMARY KEY, est_id INT, role VARCHAR(16), post VARCHAR(255), invited_by INT, created_at BIGINT);
CREATE TABLE IF NOT EXISTS sms_codes (phone VARCHAR(128) PRIMARY KEY, code_hash VARCHAR(64), expires BIGINT, attempts INT DEFAULT 0, sent_at BIGINT);
CREATE TABLE IF NOT EXISTS sessions (token VARCHAR(64) PRIMARY KEY, user_id INT, est_id INT, kind VARCHAR(16) DEFAULT 'user', member_id INT, expires BIGINT, created_at BIGINT, KEY (expires));

CREATE TABLE IF NOT EXISTS templates (
  id INT AUTO_INCREMENT PRIMARY KEY, est_id INT, title VARCHAR(255), zone VARCHAR(64), kind VARCHAR(32) DEFAULT 'service',
  days VARCHAR(7) DEFAULT '1111111', services VARCHAR(255) DEFAULT 'all', before_time VARCHAR(5), after_time VARCHAR(5),
  items MEDIUMTEXT, active TINYINT DEFAULT 1, created_at BIGINT, KEY (est_id)
);
CREATE TABLE IF NOT EXISTS `generated` (est_id INT, service_key VARCHAR(64), PRIMARY KEY (est_id, service_key));
CREATE TABLE IF NOT EXISTS checklists (id INT AUTO_INCREMENT PRIMARY KEY, est_id INT, service_key VARCHAR(64), template_id INT, title VARCHAR(255), zone VARCHAR(64), kind VARCHAR(32), before_at BIGINT, after_at BIGINT, KEY (est_id, service_key));
CREATE TABLE IF NOT EXISTS tasks (
  id INT AUTO_INCREMENT PRIMARY KEY, est_id INT, service_key VARCHAR(64), checklist_id INT, position INT DEFAULT 0,
  title VARCHAR(255), post VARCHAR(255), assignee_id INT, due_at BIGINT, priority VARCHAR(16) DEFAULT 'normale',
  photo_required TINYINT DEFAULT 0, photo_file INT, done_by INT, done_at BIGINT, created_by INT, created_at BIGINT, min_sec INT DEFAULT 0,
  KEY (est_id, service_key), KEY (checklist_id), KEY (est_id, done_by, done_at)
);
CREATE TABLE IF NOT EXISTS infos (id INT AUTO_INCREMENT PRIMARY KEY, est_id INT, date VARCHAR(10), kind VARCHAR(32), text VARCHAR(1000), created_by INT, created_at BIGINT, KEY (est_id, date));
CREATE TABLE IF NOT EXISTS info_reads (info_id INT, member_id INT, PRIMARY KEY (info_id, member_id));
CREATE TABLE IF NOT EXISTS incidents (
  id INT AUTO_INCREMENT PRIMARY KEY, est_id INT, service_key VARCHAR(64), category VARCHAR(64), title VARCHAR(255), description TEXT,
  photo_file INT, urgent TINYINT DEFAULT 0, status VARCHAR(16) DEFAULT 'ouvert', resolution TEXT,
  created_by INT, created_at BIGINT, resolved_by INT, resolved_at BIGINT, KEY (est_id, status)
);
CREATE TABLE IF NOT EXISTS incident_events (id INT AUTO_INCREMENT PRIMARY KEY, incident_id INT, member_id INT, at BIGINT, text TEXT, KEY (incident_id));
CREATE TABLE IF NOT EXISTS handovers (id INT AUTO_INCREMENT PRIMARY KEY, est_id INT, service_key VARCHAR(64), author_id INT, sections MEDIUMTEXT, auto MEDIUMTEXT, published_at BIGINT, created_at BIGINT, UNIQUE KEY (est_id, service_key));
CREATE TABLE IF NOT EXISTS handover_reads (handover_id INT, member_id INT, at BIGINT, PRIMARY KEY (handover_id, member_id));

CREATE TABLE IF NOT EXISTS equipment (id INT AUTO_INCREMENT PRIMARY KEY, est_id INT, name VARCHAR(255), min DOUBLE, max DOUBLE, active TINYINT DEFAULT 1);
CREATE TABLE IF NOT EXISTS readings (id INT AUTO_INCREMENT PRIMARY KEY, est_id INT, equipment_id INT, service_key VARCHAR(64), value DOUBLE, out_of_range TINYINT, incident_id INT, member_id INT, at BIGINT, KEY (est_id, service_key));
CREATE TABLE IF NOT EXISTS receptions (id INT AUTO_INCREMENT PRIMARY KEY, est_id INT, supplier VARCHAR(255), temp DOUBLE, lot VARCHAR(255), conform TINYINT, photo_file INT, member_id INT, at BIGINT, KEY (est_id, at));

CREATE TABLE IF NOT EXISTS punches (
  id INT AUTO_INCREMENT PRIMARY KEY, est_id INT, member_id INT, in_at BIGINT, out_at BIGINT, break_min INT DEFAULT 0,
  break_start BIGINT, photo_in INT, photo_out INT, source VARCHAR(32), status VARCHAR(16) DEFAULT 'open',
  validated_by INT, validated_at BIGINT, reminded TINYINT DEFAULT 0, alerted TINYINT DEFAULT 0, KEY (est_id, status), KEY (member_id, in_at)
);
CREATE TABLE IF NOT EXISTS punch_corrections (id INT AUTO_INCREMENT PRIMARY KEY, punch_id INT, by_id INT, at BIGINT, reason VARCHAR(500), `before` TEXT, `after` TEXT, KEY (punch_id));

CREATE TABLE IF NOT EXISTS documents (id INT AUTO_INCREMENT PRIMARY KEY, user_id INT, type VARCHAR(32), file_id INT, expires VARCHAR(10), uploaded_at BIGINT, expiry_alerted TINYINT DEFAULT 0, KEY (user_id));
CREATE TABLE IF NOT EXISTS doc_flags (user_id INT PRIMARY KEY, sejour_na TINYINT DEFAULT 1);
CREATE TABLE IF NOT EXISTS dispo_requests (
  id INT AUTO_INCREMENT PRIMARY KEY, est_id INT, date VARCHAR(10), start VARCHAR(5), `end` VARCHAR(5), post VARCHAR(255), count INT, note VARCHAR(1000),
  mode VARCHAR(16), created_by INT, created_at BIGINT, broadcast_all_at BIGINT, status VARCHAR(16) DEFAULT 'ouverte', KEY (est_id)
);
CREATE TABLE IF NOT EXISTS dispo_responses (id INT AUTO_INCREMENT PRIMARY KEY, request_id INT, member_id INT, answer VARCHAR(16), status VARCHAR(16), at BIGINT, extended_until BIGINT, UNIQUE KEY (request_id, member_id));
CREATE TABLE IF NOT EXISTS messages (id INT AUTO_INCREMENT PRIMARY KEY, est_id INT, thread VARCHAR(64), from_id INT, text TEXT, at BIGINT, KEY (est_id, thread));

CREATE TABLE IF NOT EXISTS files (id INT AUTO_INCREMENT PRIMARY KEY, est_id INT, owner_user INT, kind VARCHAR(32), name VARCHAR(255), mime VARCHAR(64), iv VARCHAR(64), tag VARCHAR(64), size INT, created_at BIGINT);
CREATE TABLE IF NOT EXISTS notifications (id INT AUTO_INCREMENT PRIMARY KEY, member_id INT, title VARCHAR(255), body TEXT, url VARCHAR(500), at BIGINT, `read` TINYINT DEFAULT 0, KEY (member_id, `read`));
CREATE TABLE IF NOT EXISTS push_subs (endpoint VARCHAR(700) PRIMARY KEY, member_id INT, `keys` TEXT);

-- Nouveautés (features.js)
CREATE TABLE IF NOT EXISTS checklist_opens (checklist_id INT, member_id INT, at BIGINT, PRIMARY KEY (checklist_id, member_id));
CREATE TABLE IF NOT EXISTS leaves (
  id INT AUTO_INCREMENT PRIMARY KEY, est_id INT, member_id INT, type VARCHAR(16), start_date VARCHAR(10), end_date VARCHAR(10), half VARCHAR(4) DEFAULT '',
  note VARCHAR(1000) DEFAULT '', status VARCHAR(16) DEFAULT 'pending', decided_by INT, decided_at BIGINT, decision_note VARCHAR(1000) DEFAULT '', created_at BIGINT,
  KEY (est_id, end_date)
);
CREATE TABLE IF NOT EXISTS shifts (
  id INT AUTO_INCREMENT PRIMARY KEY, est_id INT, member_id INT, date VARCHAR(10), start_hm VARCHAR(5), end_hm VARCHAR(5), post VARCHAR(255) DEFAULT '',
  note VARCHAR(1000) DEFAULT '', published TINYINT DEFAULT 0, created_by INT, created_at BIGINT, KEY (est_id, date), KEY (member_id, date)
);
CREATE TABLE IF NOT EXISTS awards (est_id INT, month VARCHAR(7), member_id INT, points INT, at BIGINT, PRIMARY KEY (est_id, month));

-- Propre à PHP : ce que Node gardait en mémoire
CREATE TABLE IF NOT EXISTS throttle (k VARCHAR(128), at BIGINT, KEY (k, at));
CREATE TABLE IF NOT EXISTS pin_fails (member_id INT PRIMARY KEY, n INT DEFAULT 0, until BIGINT DEFAULT 0);
CREATE TABLE IF NOT EXISTS kv (k VARCHAR(64) PRIMARY KEY, v TEXT);
-- Adresses e-mail recueillies à la connexion et à l'inscription
CREATE TABLE IF NOT EXISTS contacts (email VARCHAR(128) PRIMARY KEY, source VARCHAR(16), first_at BIGINT, last_at BIGINT, verified_at BIGINT);
