import { describe, expect, it } from "vitest"
import rebang from "../server/sources/rebang"

describe("rebang.today source", () => {
  it("fetches today/weekly/monthly lists", async () => {
    for (const id of ["rebang-today", "rebang-weekly", "rebang-monthly"] as const) {
      const getter = rebang[id]
      expect(getter).toBeTypeOf("function")
      const items = await getter!()
      expect(items.length).toBeGreaterThan(0)
      for (const item of items) {
        expect(item.id).toBeTruthy()
        expect(item.title).toBeTruthy()
        expect(item.url).toMatch(/^https?:\/\//)
      }

      console.log(id, items.length, JSON.stringify(items[0]).slice(0, 200))
    }
  }, 60000)
})
