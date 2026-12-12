SELECT t.id,t.title,p.title AS project_title,u.email,t.due_at
FROM tasks t JOIN projects p ON p.id=t.project_id
JOIN users u ON u.id=t.owner_id
WHERE NOT t.done AND t.due_at < TIMESTAMPTZ '2026-10-30T00:00:00Z'
ORDER BY t.due_at,t.id;

SELECT u.id,u.email,COUNT(t.id)::int AS task_count,
       COUNT(t.id) FILTER (WHERE t.done)::int AS done_count
FROM users u LEFT JOIN tasks t ON t.owner_id=u.id
GROUP BY u.id,u.email ORDER BY u.id;

SELECT id,title FROM tasks WHERE due_at IS NULL ORDER BY id;
SELECT COUNT(*) AS misleading_zero FROM tasks WHERE due_at = NULL;
