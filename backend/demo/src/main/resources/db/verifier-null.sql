-- Vérifier les NULL dans plateforme_triche (MySQL Workbench)
USE plateforme_triche;

-- 1) Vue d'ensemble exams
SELECT id, title, published, room_code, timer_type, scoring_system
FROM exams
ORDER BY id;

-- 2) NULL normaux vs problématiques (exams)
SELECT id, title, published, room_code,
       CASE
         WHEN published = 0 AND room_code IS NULL THEN 'OK brouillon'
         WHEN published = 1 AND room_code IS NOT NULL THEN 'OK publié'
         WHEN published = 1 AND room_code IS NULL THEN 'PROBLÈME: publié sans code'
         WHEN published = 0 AND room_code IS NOT NULL THEN 'À nettoyer: brouillon avec code'
         ELSE 'À vérifier'
       END AS statut
FROM exams
WHERE id > 0;

-- 3) Questions sans type (ne doit pas arriver)
SELECT id, exam_id, text, type FROM questions WHERE id > 0 AND (type IS NULL OR type = '');

-- 4) Comptage rapide
SELECT
  (SELECT COUNT(*) FROM exams WHERE published = 0 AND room_code IS NULL) AS brouillons_sans_code,
  (SELECT COUNT(*) FROM exams WHERE published = 1 AND room_code IS NOT NULL) AS publies_avec_code,
  (SELECT COUNT(*) FROM exams WHERE published = 1 AND room_code IS NULL) AS publies_sans_code;
