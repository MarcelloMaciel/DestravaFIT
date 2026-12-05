-- ============================================================================
-- DestravaFIT — Migration 007: Hardening de Segurança, Search Path e Menor Privilégio
-- ----------------------------------------------------------------------------
-- 1. Fixa `search_path = public` em `handle_updated_at()` (Supabase Security Advisor).
-- 2. Revoga privilégios da role `anon` em todas as tabelas particulares, mantendo
--    acesso estritamente à role `authenticated` protegida por FORCE RLS (`auth.uid() = user_id`).
-- 3. Migra a chave primária de `workout_history` de global `(id)` para composta
--    `(user_id, id)` para impedir qualquer colisão ou sonda entre contas.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Migração segura da PK de workout_history para (user_id, id) sem perda de dados
DO $$
DECLARE
  pk_name TEXT;
  pk_cols TEXT;
BEGIN
  SELECT c.conname,
         string_agg(a.attname, ',' ORDER BY u.ord)
    INTO pk_name, pk_cols
  FROM pg_constraint c
  JOIN unnest(c.conkey) WITH ORDINALITY AS u(attnum, ord) ON TRUE
  JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = u.attnum
  WHERE c.conrelid = 'public.workout_history'::regclass
    AND c.contype = 'p'
  GROUP BY c.conname;

  IF pk_name IS NOT NULL AND pk_cols <> 'user_id,id' THEN
    EXECUTE format('ALTER TABLE public.workout_history DROP CONSTRAINT %I', pk_name);
    ALTER TABLE public.workout_history ADD PRIMARY KEY (user_id, id);
  END IF;
END
$$;

-- Princípio do Menor Privilégio: role `anon` não tem acesso às tabelas privadas
REVOKE ALL ON TABLE public.user_profiles FROM anon;
REVOKE ALL ON TABLE public.user_plans FROM anon;
REVOKE ALL ON TABLE public.user_plan_history FROM anon;
REVOKE ALL ON TABLE public.user_workouts FROM anon;
REVOKE ALL ON TABLE public.workout_history FROM anon;
REVOKE ALL ON TABLE public.user_favorites FROM anon;
REVOKE ALL ON TABLE public.user_exercise_weights FROM anon;
REVOKE ALL ON TABLE public.user_activity_log FROM anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_plans TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_plan_history TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_workouts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.workout_history TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_favorites TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_exercise_weights TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_activity_log TO authenticated;
