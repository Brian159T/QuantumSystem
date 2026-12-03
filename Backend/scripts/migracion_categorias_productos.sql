BEGIN;

ALTER TABLE "Productos"
    ADD COLUMN IF NOT EXISTS "Categoria" VARCHAR(80);

UPDATE "Productos"
SET "Categoria" = 'Exclusivos de vehículos eléctricos'
WHERE "Categoria" IS NULL OR "Categoria" = 'General';

ALTER TABLE "Productos"
    ALTER COLUMN "Categoria" SET DEFAULT 'Exclusivos de vehículos eléctricos',
    ALTER COLUMN "Categoria" SET NOT NULL;

ALTER TABLE "Productos"
    DROP CONSTRAINT IF EXISTS "Productos_categoria_check";

ALTER TABLE "Productos"
    ADD CONSTRAINT "Productos_categoria_check"
    CHECK ("Categoria" IN (
        'Exclusivos de vehículos eléctricos',
        'Carrocería e iluminación',
        'Accesorios de carga'
    ));

UPDATE "Productos" SET "embedding" = NULL;

COMMIT;
