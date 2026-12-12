-- Зөвхөн fullstack_course_test-ийн demo_seats дээр; verify эхлээд fixture үүсгэнэ.
-- Terminal A:
BEGIN;
SELECT remaining FROM demo_seats WHERE id=1 FOR UPDATE;
-- remaining > 0 байвал:
UPDATE demo_seats SET remaining=remaining-1 WHERE id=1;
COMMIT;

-- Terminal B дээр A commit-ээс ӨМНӨ SELECT ... FOR UPDATE ажиллуулбал
-- A-г хүлээгээд шинэ утгыг харна. Шалгах + UPDATE + booking нэг transaction-д байна.
-- Дараах нь ижил мөрийг atomic conditional UPDATE-ээр хамгаалах өөр арга:
UPDATE demo_seats SET remaining=remaining-1
WHERE id=1 AND remaining>0 RETURNING remaining;
