-- Энэ жишээний өөрчлөлтийг ROLLBACK буцаана. Бодит өгөгдөлд туршихгүй.
BEGIN;
INSERT INTO tasks(project_id,owner_id,title)
VALUES(1,1,'SQL туршилт') RETURNING id,title,done;
UPDATE tasks SET done=true WHERE id=1 AND owner_id=1 RETURNING id,title,done;
DELETE FROM tasks WHERE id=4 AND owner_id=2 RETURNING id,title;
SELECT id,title,done FROM tasks WHERE owner_id=1 ORDER BY id LIMIT 10;
ROLLBACK;
SELECT id,title,done FROM tasks ORDER BY id;
