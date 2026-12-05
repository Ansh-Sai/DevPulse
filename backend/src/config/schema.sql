CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(120) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  organization VARCHAR(160) NOT NULL DEFAULT 'Personal Workspace',
  role VARCHAR(80) NOT NULL DEFAULT 'Workspace Owner',
  timezone VARCHAR(80) NOT NULL DEFAULT 'Asia/Kolkata',
  plan VARCHAR(80) NOT NULL DEFAULT 'Developer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS monitors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(120) NOT NULL,
  url TEXT NOT NULL,
  method VARCHAR(10) NOT NULL DEFAULT 'GET' CHECK (method IN ('GET','POST','PUT','DELETE')),
  interval_seconds INTEGER NOT NULL DEFAULT 60 CHECK (interval_seconds IN (30,60,300)),
  timeout_seconds INTEGER NOT NULL DEFAULT 5 CHECK (timeout_seconds BETWEEN 1 AND 60),
  expected_status_code INTEGER NOT NULL DEFAULT 200 CHECK (expected_status_code BETWEEN 100 AND 599),
  consecutive_failures_threshold INTEGER NOT NULL DEFAULT 3 CHECK (consecutive_failures_threshold BETWEEN 1 AND 20),
  is_paused BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS check_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  monitor_id UUID NOT NULL REFERENCES monitors(id) ON DELETE CASCADE,
  status VARCHAR(12) NOT NULL CHECK (status IN ('up','degraded','down')),
  status_code INTEGER,
  response_time_ms INTEGER NOT NULL DEFAULT 0,
  region VARCHAR(80) NOT NULL DEFAULT 'local',
  error_message TEXT,
  checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_checks_monitor_time ON check_results(monitor_id, checked_at DESC);

CREATE TABLE IF NOT EXISTS incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  monitor_id UUID NOT NULL REFERENCES monitors(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'ongoing' CHECK (status IN ('investigating','ongoing','resolved')),
  severity VARCHAR(20) NOT NULL DEFAULT 'critical' CHECK (severity IN ('critical','major','minor')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  failure_count INTEGER NOT NULL DEFAULT 1,
  error_summary TEXT NOT NULL DEFAULT '',
  http_status_code INTEGER
);
CREATE INDEX IF NOT EXISTS idx_incidents_user_started ON incidents(user_id, started_at DESC);

CREATE TABLE IF NOT EXISTS incident_timeline (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
  type VARCHAR(40) NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  meta TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS status_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  slug VARCHAR(100) NOT NULL,
  title VARCHAR(160) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  custom_domain VARCHAR(255),
  is_public BOOLEAN NOT NULL DEFAULT TRUE,
  show_latency BOOLEAN NOT NULL DEFAULT TRUE,
  show_incident_history BOOLEAN NOT NULL DEFAULT TRUE,
  monitor_ids UUID[] NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, slug)
);

CREATE TABLE IF NOT EXISTS notification_settings (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notification_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  channel VARCHAR(20) NOT NULL,
  event VARCHAR(40) NOT NULL,
  target TEXT NOT NULL DEFAULT '',
  incident_title TEXT NOT NULL DEFAULT '',
  status VARCHAR(20) NOT NULL DEFAULT 'delivered',
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
