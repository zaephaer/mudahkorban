-- Makes audit_log append-only (PRD 13.16): any UPDATE, DELETE or TRUNCATE raises an error,
-- even for the table owner (neondb_owner). Only someone who deliberately drops these triggers
-- can edit the log. A separate limited app DB user is the stronger long-term version.
--
-- Apply once at go-live:   pnpm prisma db execute --file prisma/sql/audit-log-lock.sql
-- Safe to re-run (idempotent).
-- To clear test rows BEFORE locking: DELETE FROM audit_log;  (impossible afterwards)

CREATE OR REPLACE FUNCTION audit_log_immutable() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'audit_log is append-only (% blocked)', TG_OP;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS audit_log_no_update_delete ON audit_log;
CREATE TRIGGER audit_log_no_update_delete
  BEFORE UPDATE OR DELETE ON audit_log
  FOR EACH ROW EXECUTE FUNCTION audit_log_immutable();

DROP TRIGGER IF EXISTS audit_log_no_truncate ON audit_log;
CREATE TRIGGER audit_log_no_truncate
  BEFORE TRUNCATE ON audit_log
  FOR EACH STATEMENT EXECUTE FUNCTION audit_log_immutable();
