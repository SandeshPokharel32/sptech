-- Full-text search index for product listing (ARCHITECTURE.md §4).
-- Queried via $queryRaw with plainto_tsquery; not representable in schema.prisma.
CREATE INDEX "Product_fts_idx" ON "Product"
  USING GIN (to_tsvector('english', "name" || ' ' || "description"));
