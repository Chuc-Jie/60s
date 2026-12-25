import { describe, expect, it } from 'vitest'

import { resolvePlace } from '../src/v3/lib/city-data.ts'

describe('resolvePlace', () => {
  it('resolves cities that the online search misses', () => {
    expect(resolvePlace('汕头')).toMatchObject({ province: '广东省', city: '汕头市', code: '440500' })
    expect(resolvePlace('广州')).toMatchObject({ province: '广东省', city: '广州市', code: '440100' })
    expect(resolvePlace('深圳')).toMatchObject({ province: '广东省', city: '深圳市', code: '440300' })
    expect(resolvePlace('天津')).toMatchObject({ province: '天津市', city: '天津市', code: '120100' })
  })

  it('resolves counties and compound place names', () => {
    expect(resolvePlace('朝阳')).toMatchObject({ province: '北京市', county: '朝阳区' })
    expect(resolvePlace('北京市朝阳区')).toMatchObject({ province: '北京市', county: '朝阳区' })
    expect(resolvePlace('广东汕头')).toMatchObject({ province: '广东省', city: '汕头市' })
  })

  it('uses province and city hints to disambiguate duplicate names', () => {
    expect(resolvePlace('朝阳', '辽宁省', '朝阳市')).toMatchObject({ province: '辽宁省', city: '朝阳市' })
    expect(resolvePlace('朝阳', '', '')).toMatchObject({ province: '北京市', county: '朝阳区' })
  })

  it('returns undefined for unknown places so callers can fall back to online search', () => {
    expect(resolvePlace('不存在的城市')).toBeUndefined()
    expect(resolvePlace('   ')).toBeUndefined()
  })
})
