ALTER TABLE "skills"
    ADD COLUMN "status" TEXT NOT NULL DEFAULT 'active';

ALTER TABLE "holidays"
    ADD COLUMN "status" TEXT NOT NULL DEFAULT 'active';
