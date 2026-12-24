-- Extensões usadas pela API (planejamento §3.4). Só para o banco local:
-- em staging e produção quem cria é a primeira migration (sessão F0-05).
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
