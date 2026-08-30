-- ReceptIA — Esquema de base de datos Cloudflare D1
-- Aplicar con: wrangler d1 execute receptia-db --file=./db/schema.sql

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  agency_name TEXT NOT NULL,
  phone TEXT,
  password_hash TEXT NOT NULL,
  plan TEXT NOT NULL DEFAULT 'free',            -- free | starter | profesional | agencia
  plan_status TEXT NOT NULL DEFAULT 'active',   -- active | inactive | past_due
  plan_activated_at TEXT,
  plan_expires_at TEXT,
  wompi_payment_source_id TEXT,
  wompi_customer_email TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions (user_id);

CREATE TABLE IF NOT EXISTS contacts (
  id TEXT PRIMARY KEY,
  agency_id TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  source TEXT NOT NULL DEFAULT 'manual',        -- llamada | web | manual
  status TEXT NOT NULL DEFAULT 'nuevo',         -- nuevo | contactado | cita | cliente | perdido
  interest TEXT,                                -- comprar | arrendar | vender
  property_id TEXT,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_contacts_agency ON contacts (agency_id, created_at);

CREATE TABLE IF NOT EXISTS properties (
  id TEXT PRIMARY KEY,
  agency_id TEXT NOT NULL,
  title TEXT NOT NULL,
  type TEXT NOT NULL,                           -- venta | arriendo
  price_cop INTEGER NOT NULL,
  address TEXT,
  city TEXT,
  area_m2 INTEGER,
  bedrooms INTEGER,
  bathrooms INTEGER,
  parking INTEGER,
  photos TEXT,                                  -- JSON: ["https://..."]
  status TEXT NOT NULL DEFAULT 'disponible',    -- disponible | reservada | vendida | arrendada | inactiva
  description TEXT,
  featured INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_properties_agency ON properties (agency_id, status);

CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY,
  agency_id TEXT NOT NULL,
  contact_id TEXT NOT NULL,
  property_id TEXT,
  title TEXT,
  starts_at TEXT NOT NULL,                      -- ISO 8601, zona America/Bogota
  duration_min INTEGER NOT NULL DEFAULT 30,
  status TEXT NOT NULL DEFAULT 'pendiente',     -- pendiente | confirmada | completada | cancelada
  notes TEXT,
  source TEXT NOT NULL DEFAULT 'manual',        -- llamada | web | manual
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_appointments_agency ON appointments (agency_id, starts_at);

CREATE TABLE IF NOT EXISTS voice_configs (
  agency_id TEXT PRIMARY KEY,
  greeting TEXT,
  business_hours TEXT,                          -- JSON: {"open":"09:00","close":"18:00","days":[1,2,3,4,5]}
  language TEXT NOT NULL DEFAULT 'es-CO',
  prompt TEXT,
  booking_enabled INTEGER NOT NULL DEFAULT 1,
  property_search_enabled INTEGER NOT NULL DEFAULT 1,
  transfer_enabled INTEGER NOT NULL DEFAULT 1,
  vapi_assistant_id TEXT,
  vapi_phone_number_id TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS call_logs (
  id TEXT PRIMARY KEY,
  agency_id TEXT NOT NULL,
  vapi_call_id TEXT,
  phone_number TEXT,
  direction TEXT NOT NULL DEFAULT 'inbound',    -- inbound | outbound
  status TEXT,
  started_at TEXT,
  ended_at TEXT,
  duration_sec INTEGER,
  transcript TEXT,
  outcome TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_calls_agency ON call_logs (agency_id, created_at);

CREATE TABLE IF NOT EXISTS billing_events (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  payload TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_billing_user ON billing_events (user_id, created_at);
