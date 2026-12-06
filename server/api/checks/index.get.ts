import { desc, eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const rows = await useDb(event)
    .select({ id: schema.checks.id, createdAt: schema.checks.createdAt, kind: schema.checks.kind, input: schema.checks.input })
    .from(schema.checks)
    .where(eq(schema.checks.userId, user.id))
    .orderBy(desc(schema.checks.createdAt))
    .limit(30)
  return rows.map((r) => ({ ...r, input: r.input.slice(0, 80) }))
})
