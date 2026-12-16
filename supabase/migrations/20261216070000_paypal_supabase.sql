BEGIN;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS user_id uuid;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'orders_user_id_fkey'
      AND conrelid = 'public.orders'::regclass
  ) THEN
    ALTER TABLE public.orders
      ADD CONSTRAINT orders_user_id_fkey
      FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
  END IF;
END;
$$;

CREATE INDEX IF NOT EXISTS orders_user_id_idx
  ON public.orders (user_id);

CREATE UNIQUE INDEX IF NOT EXISTS orders_paypal_order_id_unique_idx
  ON public.orders (paypal_order_id)
  WHERE paypal_order_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS orders_paypal_capture_id_unique_idx
  ON public.orders (paypal_capture_id)
  WHERE paypal_capture_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.exam_entitlements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE RESTRICT,
  exam_id uuid NOT NULL REFERENCES public.exams(id) ON DELETE RESTRICT,
  granted_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT exam_entitlements_user_exam_unique UNIQUE (user_id, exam_id),
  CONSTRAINT exam_entitlements_order_exam_unique UNIQUE (order_id, exam_id)
);

CREATE INDEX IF NOT EXISTS exam_entitlements_order_id_idx
  ON public.exam_entitlements (order_id);

ALTER TABLE public.exam_entitlements ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.exam_entitlements FROM anon, authenticated;
GRANT SELECT ON TABLE public.exam_entitlements TO authenticated, service_role;

DROP POLICY IF EXISTS "Users can read their own exam entitlements"
  ON public.exam_entitlements;
CREATE POLICY "Users can read their own exam entitlements"
  ON public.exam_entitlements
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.complete_paypal_order(
  p_order_id uuid,
  p_user_id uuid,
  p_capture_id text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  order_row public.orders%ROWTYPE;
  item jsonb;
  exam_uuid uuid;
BEGIN
  IF p_capture_id IS NULL OR length(trim(p_capture_id)) = 0 THEN
    RAISE EXCEPTION 'A PayPal capture ID is required.';
  END IF;

  SELECT *
  INTO order_row
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Payment order was not found.';
  END IF;

  IF order_row.user_id IS DISTINCT FROM p_user_id THEN
    RAISE EXCEPTION 'Payment order ownership could not be verified.';
  END IF;

  IF order_row.status = 'paid' THEN
    IF order_row.paypal_capture_id IS DISTINCT FROM p_capture_id THEN
      RAISE EXCEPTION 'Payment order was completed with another capture.';
    END IF;
  ELSE
    IF order_row.status <> 'pending' THEN
      RAISE EXCEPTION 'Payment order is not pending.';
    END IF;
    IF order_row.paypal_capture_id IS NOT NULL
      AND order_row.paypal_capture_id <> p_capture_id THEN
      RAISE EXCEPTION 'Payment order has another capture ID.';
    END IF;

    UPDATE public.orders
    SET status = 'paid',
        paypal_capture_id = p_capture_id,
        paid_at = COALESCE(paid_at, now())
    WHERE id = p_order_id;
  END IF;

  IF jsonb_typeof(order_row.items) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'Payment order has no exam items.';
  END IF;
  IF jsonb_array_length(order_row.items) = 0 THEN
    RAISE EXCEPTION 'Payment order has no exam items.';
  END IF;

  FOR item IN
    SELECT value FROM jsonb_array_elements(order_row.items)
  LOOP
    IF item ->> 'examId' IS NULL THEN
      RAISE EXCEPTION 'Payment order contains an invalid exam item.';
    END IF;

    exam_uuid := (item ->> 'examId')::uuid;

    INSERT INTO public.exam_entitlements (user_id, order_id, exam_id)
    VALUES (p_user_id, p_order_id, exam_uuid)
    ON CONFLICT (user_id, exam_id) DO NOTHING;
  END LOOP;
END;
$$;

REVOKE ALL ON FUNCTION public.complete_paypal_order(uuid, uuid, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.complete_paypal_order(uuid, uuid, text)
  TO service_role;

COMMIT;
