import { drizzle } from 'drizzle-orm/d1'
import type { H3Event } from 'h3'
import * as schema from '../db/schema'

export { schema }

export function useDb(event: H3Event) {
  const binding = event.context.cloudflare?.env?.DB
  if (!binding) throw createError({ statusCode: 500, message: 'D1 (DB) binding is missing' })
  return drizzle(binding, { schema })
}
export type Db = ReturnType<typeof useDb>

export const newId = () => crypto.randomUUID().replace(/-/g, '')
