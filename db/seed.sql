-- ReceptIA — Datos demo (opcional, solo desarrollo)
-- Usuario demo: demo@receptia.co / demo1234

INSERT OR IGNORE INTO users (id, email, name, agency_name, phone, password_hash, plan, plan_status, plan_activated_at, created_at, updated_at)
VALUES (
  'demo-agency',
  'demo@receptia.co',
  'María Fernanda López',
  'Inmobiliaria El Nogal',
  '+573001234567',
  'pbkdf2$100000$c0b64a63a642d01c90903dcd534ca667$e37a600852bb127fd854296302897264eb34be86d72c8c60f5c333e05e32bace',
  'starter',
  'active',
  '2026-08-01T00:00:00.000Z',
  '2026-08-01T00:00:00.000Z',
  '2026-08-01T00:00:00.000Z'
);

INSERT OR IGNORE INTO properties (id, agency_id, title, type, price_cop, address, city, area_m2, bedrooms, bathrooms, parking, photos, status, description, featured, created_at, updated_at) VALUES
('prop-001', 'demo-agency', 'Apartamento en Chapinero Alto', 'venta', 650000000, 'Cra 7 # 64-30, Ed. Torre Verde', 'Bogotá', 92, 3, 2, 1, '["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9"]', 'disponible', 'Apartamento luminoso de 3 alcobas con balcón, cerca al Parque de la 93.', 1, '2026-08-01T00:00:00.000Z', '2026-08-01T00:00:00.000Z'),
('prop-002', 'demo-agency', 'Casa en Poblado, Medellín', 'venta', 980000000, 'Calle 9 # 43-12', 'Medellín', 210, 4, 3, 2, '["https://images.unsplash.com/photo-1600585154340-be6161a56a0c"]', 'disponible', 'Casa familiar con patio y zona social, en el corazón de El Poblado.', 1, '2026-08-01T00:00:00.000Z', '2026-08-01T00:00:00.000Z'),
('prop-003', 'demo-agency', 'Oficina en el Centro Empresarial', 'arriendo', 4500000, 'Calle 100 # 19-54, Torre B', 'Bogotá', 65, 0, 1, 1, '["https://images.unsplash.com/photo-1497366754035-f200968a6e72"]', 'disponible', 'Oficina amoblada con vista a la ciudad, parqueadero incluido.', 0, '2026-08-01T00:00:00.000Z', '2026-08-01T00:00:00.000Z'),
('prop-004', 'demo-agency', 'Apartaestudio en El Poblado', 'arriendo', 2100000, 'Cra 43B # 10-20', 'Medellín', 40, 1, 1, 1, '["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267"]', 'disponible', 'Apartaestudio moderno, amoblado, cerca a la Milla de Oro.', 0, '2026-08-01T00:00:00.000Z', '2026-08-01T00:00:00.000Z');

INSERT OR IGNORE INTO contacts (id, agency_id, name, phone, email, source, status, interest, property_id, notes, created_at, updated_at) VALUES
('con-001', 'demo-agency', 'Andrés Giraldo', '+573102233445', 'andres.giraldo@email.com', 'llamada', 'cita', 'comprar', 'prop-001', 'Llamó interesado en Chapinero Alto, quiere visitar el sábado.', '2026-08-10T15:30:00.000Z', '2026-08-10T15:30:00.000Z'),
('con-002', 'demo-agency', 'Carolina Mejía', '+573154455667', 'caro.mejia@email.com', 'web', 'nuevo', 'arrendar', 'prop-004', 'Buscó apartaestudios en Medellín por la web.', '2026-08-12T10:00:00.000Z', '2026-08-12T10:00:00.000Z');

INSERT OR IGNORE INTO appointments (id, agency_id, contact_id, property_id, title, starts_at, duration_min, status, notes, source, created_at, updated_at) VALUES
('app-001', 'demo-agency', 'con-001', 'prop-001', 'Visita Apartamento Chapinero Alto', '2026-08-17T10:00:00-05:00', 45, 'pendiente', 'Agendada por llamada entrante con el agente de voz.', 'llamada', '2026-08-10T15:31:00.000Z', '2026-08-10T15:31:00.000Z');

INSERT OR IGNORE INTO voice_configs (agency_id, greeting, business_hours, language, prompt, booking_enabled, property_search_enabled, transfer_enabled, updated_at) VALUES
('demo-agency', 'Hola, gracias por llamar a Inmobiliaria El Nogal. Soy la recepcionista virtual, ¿en qué puedo ayudarte hoy?', '{"open":"09:00","close":"18:00","days":[1,2,3,4,5]}', 'es-CO', NULL, 1, 1, 1, '2026-08-01T00:00:00.000Z');
