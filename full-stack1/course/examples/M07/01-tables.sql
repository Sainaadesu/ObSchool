SELECT current_database(), current_user, version();
SELECT id,email FROM users ORDER BY id;
SELECT id,owner_id,title FROM projects ORDER BY id;
SELECT id,project_id,owner_id,title,done,due_at FROM tasks ORDER BY id;
SELECT column_name,data_type,is_nullable
FROM information_schema.columns
WHERE table_schema='public' AND table_name='tasks'
ORDER BY ordinal_position;
