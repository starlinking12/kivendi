import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import postgres from "postgres";

const databaseUrl = process.env.DATABASE_URL;
const migrationDatabaseUrl = process.env.MIGRATION_DATABASE_URL;

if (!databaseUrl || !migrationDatabaseUrl) {
  throw new Error("DATABASE_URL and MIGRATION_DATABASE_URL are required for tenant isolation tests");
}

const app = postgres(databaseUrl, { max: 1 });
const migrator = postgres(migrationDatabaseUrl, { max: 1 });

const userA = "11111111-1111-4111-8111-111111111111";
const userB = "22222222-2222-4222-8222-222222222222";
const businessA = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const businessB = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

async function businessesFor(userId: string | null): Promise<string[]> {
  return app.begin(async (sql) => {
    await sql`select set_config('app.user_id', ${userId ?? ""}, true)`;
    const rows = await sql<{ id: string }[]>`
      select id from businesses order by id
    `;
    return rows.map((row) => row.id);
  });
}

describe("PostgreSQL tenant isolation", () => {
  beforeAll(async () => {
    await migrator`select 1`;
  });

  beforeEach(async () => {
    await migrator`
      truncate table memberships, businesses, users cascade
    `;
    await migrator`
      insert into users (id, email, display_name)
      values
        (${userA}, 'a@example.test', 'User A'),
        (${userB}, 'b@example.test', 'User B')
    `;
    await migrator`
      insert into businesses (id, name, slug, created_by_user_id)
      values
        (${businessA}, 'Business A', 'business-a', ${userA}),
        (${businessB}, 'Business B', 'business-b', ${userB})
    `;
    await migrator`
      insert into memberships (business_id, user_id, role)
      values
        (${businessA}, ${userA}, 'owner'),
        (${businessB}, ${userB}, 'owner')
    `;
  });

  afterAll(async () => {
    await app.end();
    await migrator.end();
  });

  it("uses a non-superuser runtime role without BYPASSRLS", async () => {
    const [role] = await app<{ rolsuper: boolean; rolbypassrls: boolean }[]>`
      select rolsuper, rolbypassrls from pg_roles where rolname = current_user
    `;

    expect(role).toEqual({ rolsuper: false, rolbypassrls: false });
  });

  it("returns only the current user's business", async () => {
    await expect(businessesFor(userA)).resolves.toEqual([businessA]);
    await expect(businessesFor(userB)).resolves.toEqual([businessB]);
  });

  it("returns no businesses when tenant identity is missing", async () => {
    await expect(businessesFor(null)).resolves.toEqual([]);
  });

  it("denies direct runtime writes to tenant tables", async () => {
    await expect(
      app`
        insert into businesses (name, slug, created_by_user_id)
        values ('Denied', 'denied', ${userA})
      `,
    ).rejects.toThrow(/permission denied|row-level security/i);
  });
});
