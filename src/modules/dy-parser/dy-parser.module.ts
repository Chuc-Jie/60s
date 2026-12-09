import type { Context } from 'hono'
import type { Env } from '../../types.ts'
import { Common } from '../../common.ts'

class ServiceDyParser {
  handle() {
    return async (c: Context<Env>) => {}
  }
}

export const serviceKfc = new ServiceDyParser()
