import { and, eq } from 'drizzle-orm'
import type { CheckResult } from '~~/shared/check'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const row = await useDb(event).query.checks.findFirst({
    where: and(eq(schema.checks.id, getRouterParam(event, 'id')!), eq(schema.checks.userId, user.id)),
  })
  if (!row) throw createError({ statusCode: 404, message: '見つかりません' })
  return { ...row, result: row.result as CheckResult }
})
