-- Índice GIN para busca full-text em raw_text (PostgreSQL FTS nativo)
CREATE INDEX "idx_documents_raw_text_fts" ON "documents"
  USING GIN (to_tsvector('portuguese', COALESCE("raw_text", '')));
