-- New Horizon website — database schema
-- Run this once against your MySQL server before starting the app:
--   mysql -u root -p < schema.sql
--
-- It creates the database (if missing) and the tables the backend needs:
--   admins         — the accounts allowed to log in to /admin
--   notices        — the notices shown on the public /notices page
--   gallery_images — the photos shown on the public /gallery page
--   events         — the events shown on the public /events page
--   videos         — YouTube videos shown on the public /videos page
--   about_content  — the editable text/stats shown on the public /about page
--   slider_images  — the homepage image slider, managed from /admin/slider
--   popup_settings — the homepage popup (on/off + image), from /admin/popup

CREATE DATABASE IF NOT EXISTS newhorizon_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE newhorizon_db;

CREATE TABLE IF NOT EXISTS admins (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notices (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(255) NOT NULL,
  body        TEXT NOT NULL,
  category    VARCHAR(100) NOT NULL DEFAULT 'General',
  -- Notices on this site are dated in the Bikram Sambat calendar (e.g.
  -- "2083-01-15"), which doesn't map onto a real Gregorian DATE column,
  -- so it's stored as plain text, same as the original static data.
  date_bs     VARCHAR(20) NOT NULL,
  pinned      TINYINT(1) NOT NULL DEFAULT 0,
  published   TINYINT(1) NOT NULL DEFAULT 1,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_notices_published (published),
  INDEX idx_notices_pinned (pinned)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS gallery_images (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  src         VARCHAR(500) NOT NULL,
  alt         VARCHAR(255) NOT NULL DEFAULT '',
  sort_order  INT NOT NULL DEFAULT 0,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Starter notices so the page isn't empty on first run. Feel free to delete
-- these from the admin panel once you've added real ones.
INSERT INTO notices (title, body, category, date_bs, pinned, published)
VALUES
  ('Grade XI Admissions Open for 2083',
   'Applications are now open for Science and Management streams. Visit the school office or apply online.',
   'Admissions', '2083-01-15', 1, 1),
  ('Entrance & Interview Schedule',
   'Dates for the Grade XI entrance and interview will be published here. Confirm at the school office.',
   'Admissions', '2083-01-20', 0, 1),
  ('Scholarship Information',
   'Merit and need-based scholarship details for new students. Enquire at the admissions desk.',
   'Scholarship', '2083-01-22', 0, 1);

-- Carries over the photos that used to be hard-coded in src/lib/school.ts,
-- so the gallery isn't empty on first run. These files already exist under
-- /public/photos in the project. New uploads from /admin/gallery are saved
-- to /public/uploads/gallery and added as rows here automatically.
INSERT INTO gallery_images (src, alt, sort_order)
VALUES
  ('/photos/campus.jpg', 'New Horizon school building', 10),
  ('/photos/front.jpg', 'Front view of the New Horizon campus', 20),
  ('/photos/students-1.jpg', 'New Horizon students', 30),
  ('/photos/teachers.jpg', 'New Horizon teaching staff', 40),
  ('/photos/library-new.jpg', 'The school library', 50),
  ('/photos/science-lab.png', 'Students in the science laboratory', 60),
  ('/photos/smart-classroom.jpg', 'A smart classroom with an interactive board', 70),
  ('/photos/volleyball.jpg', 'Students playing on the volleyball court', 80),
  ('/photos/canteen.jpg', 'The school canteen', 90),
  ('/photos/toppers.jpg', 'Felicitating our SEE toppers', 100),
  ('/photos/green-day.jpg', 'Green Day at New Horizon', 110),
  ('/photos/playground.png', 'The school playground', 120),
  ('/photos/campus-life-1.jpg', 'Campus life at New Horizon', 130),
  ('/photos/campus-life-2.jpg', 'A school event', 140),
  ('/photos/campus-life-3.jpg', 'Students and staff together', 150),
  ('/photos/campus-life-4.png', 'A moment on campus', 160),
  ('/photos/campus-life-6.png', 'School gathering', 170),
  ('/photos/students-2.jpg', 'Students on campus', 180),
  ('/photos/school-1.jpg', 'The New Horizon school grounds', 190),
  ('/photos/tansen.jpg', 'Tansen, Palpa — home of New Horizon', 200),
  ('/photos/campus-life-7.jpg', 'Aerial view of the New Horizon campus', 210),
  ('/photos/campus-life-8.jpg', 'Aerial view of the school buildings and playground', 220);

CREATE TABLE IF NOT EXISTS events (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  -- Same convention as notices.date_bs: Bikram Sambat date, stored as text.
  date_bs     VARCHAR(20) NOT NULL,
  time_label  VARCHAR(100) NOT NULL DEFAULT '',
  location    VARCHAR(255) NOT NULL DEFAULT '',
  published   TINYINT(1) NOT NULL DEFAULT 1,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_events_published (published)
) ENGINE=InnoDB;

INSERT INTO events (title, description, date_bs, time_label, location, published)
VALUES
  ('Parents-Teachers Meeting',
   'Termly meeting to discuss student progress with class teachers.',
   '2083-02-11', '10:00 AM - 1:00 PM', 'School Campus', 1),
  ('Environment Day Program',
   'Tree plantation and cleanliness drive with students and staff.',
   '2083-02-22', '9:00 AM onwards', 'School Campus', 1),
  ('School Annual Function',
   'Cultural programs, prize distribution, and performances by students.',
   '2083-03-02', '11:00 AM onwards', 'School Ground', 1);

CREATE TABLE IF NOT EXISTS videos (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  title        VARCHAR(255) NOT NULL,
  youtube_id   VARCHAR(20) NOT NULL,
  sort_order   INT NOT NULL DEFAULT 0,
  published    TINYINT(1) NOT NULL DEFAULT 1,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_videos_published (published)
) ENGINE=InnoDB;

-- A single row (id = 1) holding the editable About Us text and stats shown
-- on the public /about page and the homepage stats bar. The admin panel
-- always updates this one row rather than creating new ones.
CREATE TABLE IF NOT EXISTS about_content (
  id                 INT PRIMARY KEY DEFAULT 1,
  intro              TEXT NOT NULL,
  history            TEXT NOT NULL,
  mission            TEXT NOT NULL,
  vision             TEXT NOT NULL,
  principal_message  TEXT NOT NULL,
  principal_name     VARCHAR(150) NOT NULL DEFAULT 'The Principal',
  stat_students      VARCHAR(20) NOT NULL DEFAULT '',
  stat_teachers      VARCHAR(20) NOT NULL DEFAULT '',
  stat_programs      VARCHAR(20) NOT NULL DEFAULT '',
  stat_established   VARCHAR(20) NOT NULL DEFAULT '',
  quote_text         TEXT NOT NULL DEFAULT '',
  quote_author       VARCHAR(150) NOT NULL DEFAULT '',
  updated_at         TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_about_content_singleton CHECK (id = 1)
) ENGINE=InnoDB;

INSERT INTO about_content (
  id, intro, history, mission, vision, principal_message, principal_name,
  stat_students, stat_teachers, stat_programs, stat_established,
  quote_text, quote_author
) VALUES (
  1,
  'Established in 2049 B.S., New Horizon has grown into one of Tansen''s respected schools. Generations of families in Palpa have sent their children here to be taught well and raised with strong values.',
  'Today the school runs up to Grade XII, offering Science and Management at the higher-secondary level, and is ISO-certified in recognition of its quality. Our focus has stayed the same throughout: careful teaching, a disciplined environment, and genuine care for every student''s progress and character.',
  'To provide quality education that helps every child in our community build strong knowledge, good habits and confidence for the future.',
  'To be a school that Tansen is proud of — known for disciplined, capable students who succeed academically and contribute to society.',
  'At New Horizon, we believe every child can do well when they are taught with care and held to a clear standard. We welcome you to be part of our school family.',
  'The Principal',
  '650+', '45+', '15+', '2049 B.S. (1992 AD)',
  'Education is the most powerful weapon which you can use to change the world.',
  'Nelson Mandela'
)
ON DUPLICATE KEY UPDATE id = id;

CREATE TABLE IF NOT EXISTS slider_images (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  src         VARCHAR(500) NOT NULL,
  caption     VARCHAR(255) NOT NULL DEFAULT '',
  sort_order  INT NOT NULL DEFAULT 0,
  published   TINYINT(1) NOT NULL DEFAULT 1,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_slider_published (published)
) ENGINE=InnoDB;

INSERT INTO slider_images (src, caption, sort_order)
VALUES
  ('/photos/campus-life-7.jpg', 'New Horizon campus, Tansen-5, Palpa', 10),
  ('/photos/campus-life-8.jpg', 'Our school buildings and playground', 20),
  ('/photos/front.jpg', 'Quality education for a brighter tomorrow', 30);

-- A single row (id = 1) controlling the homepage popup: whether it shows,
-- which image it displays, and where it links to. The admin panel at
-- /admin/popup always updates this one row.
CREATE TABLE IF NOT EXISTS popup_settings (
  id         INT PRIMARY KEY DEFAULT 1,
  enabled    TINYINT(1) NOT NULL DEFAULT 1,
  image_src  VARCHAR(500) NOT NULL DEFAULT '/announcement.jpg',
  link_url   VARCHAR(255) NOT NULL DEFAULT '/admissions',
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_popup_settings_singleton CHECK (id = 1)
) ENGINE=InnoDB;

-- Seeded with the poster image already in /public/announcement.jpg so the
-- popup keeps working exactly as before until an admin uploads a new one.
INSERT INTO popup_settings (id, enabled, image_src, link_url)
VALUES (1, 1, '/announcement.jpg', '/admissions')
ON DUPLICATE KEY UPDATE id = id;

-- No admin account is created here on purpose — run `npm run seed:admin`
-- after setting ADMIN_EMAIL / ADMIN_PASSWORD in your .env file. That script
-- hashes the password properly with bcrypt instead of storing it in plain
-- SQL.
