import { and, eq, lt } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({
  text: z.string().trim().min(10, '10文字以上入力してください').max(6000, '6,000文字以内にしてください'),
  employment: z.enum(['regular', 'part', 'contract']),
})

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const { text, employment } = await readValidatedBody(event, Body.parse)
  await consumeUsage(event, user)
  const result = await checkJob(event, text, employment)
  const db = useDb(event)
  const id = newId()
  await db.insert(schema.checks).values({ id, userId: user.id, createdAt: new Date(), kind: employment, input: text, result })
  // 90日より古い履歴は消す
  await db.delete(schema.checks).where(and(eq(schema.checks.userId, user.id), lt(schema.checks.createdAt, new Date(Date.now() - 90 * 86400_000))))
  return { id }
})
