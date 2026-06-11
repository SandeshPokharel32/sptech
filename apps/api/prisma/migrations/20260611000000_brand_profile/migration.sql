-- Brand store pages (ARCHITECTURE.md §11): profile copy for /brands/[slug].
ALTER TABLE "Brand" ADD COLUMN "tagline" TEXT;
ALTER TABLE "Brand" ADD COLUMN "description" TEXT;
