-- Migración controlada para permitir propiedad por comerciante.
-- No elimina productos existentes: los registros previos quedan con id_usuario NULL
-- y no aparecen en la vista de gestión de ningún comerciante hasta ser reasignados.

BEGIN;

INSERT INTO "Roles" ("Nombre")
SELECT 'Comerciante'
WHERE NOT EXISTS (
    SELECT 1 FROM "Roles" WHERE LOWER("Nombre") = LOWER('Comerciante')
);

ALTER TABLE "Productos"
    DROP CONSTRAINT IF EXISTS "Productos_id_usuario_fkey";

ALTER TABLE "Productos"
    ADD COLUMN IF NOT EXISTS "id_usuario" INTEGER;

ALTER TABLE "Productos"
    ADD CONSTRAINT "Productos_id_usuario_fkey"
    FOREIGN KEY ("id_usuario") REFERENCES "Usuarios"("id_usuario")
    ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS "Productos_id_usuario_idx"
    ON "Productos" ("id_usuario");

COMMIT;
