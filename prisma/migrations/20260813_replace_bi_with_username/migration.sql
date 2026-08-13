-- Substituição do BI pelo username (identificador público único)
-- + consentimento registado (Lei n.º 22/11, Angola)

ALTER TABLE "User" ADD COLUMN "username" TEXT;
ALTER TABLE "User" ADD COLUMN "consentAcceptedAt" TIMESTAMP(3);
ALTER TABLE "User" ADD COLUMN "consentVersion" TEXT;

-- Backfill: username único derivado do telefone (o telefone já é único)
UPDATE "User"
SET "username" = 'user' || right(regexp_replace("phone", '\D', '', 'g'), 9)
WHERE "username" IS NULL;

-- Obrigar username e garantir unicidade
ALTER TABLE "User" ALTER COLUMN "username" SET NOT NULL;
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- Remover o BI (dado de identificação civil) da base de dados
DROP INDEX IF EXISTS "User_bi_key";
ALTER TABLE "User" DROP COLUMN IF EXISTS "bi";