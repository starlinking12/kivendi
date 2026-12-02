#!/bin/sh
set -eu

psql -v ON_ERROR_STOP=1 \
  --username "$POSTGRES_USER" \
  --dbname "$POSTGRES_DB" \
  -v app_password="$KIVENDI_APP_PASSWORD" \
  -v migrator_password="$KIVENDI_MIGRATOR_PASSWORD" <<'SQL'
SELECT format('CREATE ROLE kivendi_app LOGIN NOBYPASSRLS PASSWORD %L', :'app_password')
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'kivendi_app') \gexec

SELECT format('CREATE ROLE kivendi_migrator LOGIN PASSWORD %L', :'migrator_password')
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'kivendi_migrator') \gexec

ALTER ROLE kivendi_app LOGIN NOBYPASSRLS PASSWORD :'app_password';
ALTER ROLE kivendi_migrator LOGIN PASSWORD :'migrator_password';

GRANT CONNECT ON DATABASE kivendi TO kivendi_app, kivendi_migrator;
GRANT CREATE ON DATABASE kivendi TO kivendi_migrator;
GRANT USAGE ON SCHEMA public TO kivendi_app, kivendi_migrator;
GRANT CREATE ON SCHEMA public TO kivendi_migrator;
SQL
