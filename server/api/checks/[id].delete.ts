import { and, eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  await useDb(event)
    .delete(schema.checks)
    .where(and(eq(schema.checks.id, getRouterParam(event, 'id')!), eq(schema.checks.userId, user.id)))
  return { ok: true }
})
