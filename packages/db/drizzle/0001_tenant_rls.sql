ALTER TABLE "businesses" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "memberships" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint

GRANT USAGE ON SCHEMA public TO kivendi_app;--> statement-breakpoint
GRANT SELECT ON "businesses", "memberships" TO kivendi_app;--> statement-breakpoint

CREATE POLICY "businesses_select_member"
ON "businesses"
FOR SELECT
TO kivendi_app
USING (
  "id" IN (
    SELECT "membership"."business_id"
    FROM "memberships" AS "membership"
    WHERE "membership"."user_id" = NULLIF(current_setting('app.user_id', true), '')::uuid
  )
);--> statement-breakpoint

CREATE POLICY "memberships_select_self"
ON "memberships"
FOR SELECT
TO kivendi_app
USING (
  "user_id" = NULLIF(current_setting('app.user_id', true), '')::uuid
);
