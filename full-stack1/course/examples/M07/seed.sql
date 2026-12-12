-- Зөвхөн хоосон course fixture-д. Migration runner нь ганц удаа оруулна.
INSERT INTO users (email) VALUES ('sainaa@example.test'), ('bat@example.test'), ('empty@example.test');
INSERT INTO projects (owner_id, title) VALUES (1, 'Вебийн суурь'), (2, 'SQL давтлага');
INSERT INTO tasks (project_id, owner_id, title, done, due_at) VALUES
  (1, 1, 'DOM давтах', false, '2026-10-28T10:00:00Z'),
  (1, 1, 'HTTP тайлбарлах', true, '2026-10-27T10:00:00Z'),
  (1, 1, 'Git унших', false, NULL),
  (2, 2, 'JOIN бодох', false, '2026-11-01T10:00:00Z');
