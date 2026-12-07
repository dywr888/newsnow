import type { NewsItem } from "@shared/types"

interface RebangItem {
  item_key: string
  title: string
  www_url?: string
  mobile_url?: string
  desc?: string
  img?: string
  publish_time?: number
  extra_info?: {
    display_text_items?: { text: string }[]
    tab_key?: string
  }
}

interface RebangRes {
  code: number
  msg: string
  data: {
    list: RebangItem[]
    source_tabs?: { tab_key: string, name: string }[]
  }
}

function createRebangSource(subTab: "today" | "weekly" | "monthly") {
  return defineSource(async () => {
    const url = `https://rebang.today/api/latest-list?tab=top&sub_tab=${subTab}&page=1&page_size=50&list_mode=1`
    const res: RebangRes = await myFetch(url, {
      headers: {
        Referer: "https://rebang.today/",
      },
    })
    if (res.code !== 200 || !res.data?.list?.length) {
      throw new Error(`rebang.today: ${res.msg ?? "empty list"}`)
    }
    const tabNames = Object.fromEntries((res.data.source_tabs ?? []).map(t => [t.tab_key, t.name]))
    return res.data.list.filter(item => item.www_url).map((item): NewsItem => {
      const heat = item.extra_info?.display_text_items?.map(t => t.text).join(" · ")
      const from = item.extra_info?.tab_key ? tabNames[item.extra_info.tab_key] ?? item.extra_info.tab_key : undefined
      return {
        id: item.item_key,
        title: item.title,
        url: item.www_url!,
        mobileUrl: item.mobile_url,
        pubDate: item.publish_time ? item.publish_time * 1000 : undefined,
        extra: {
          hover: item.desc,
          info: [from, heat].filter(Boolean).join(" · ") || undefined,
        },
      }
    })
  })
}

const today = createRebangSource("today")
const weekly = createRebangSource("weekly")
const monthly = createRebangSource("monthly")

export default defineSource({
  "rebang": today,
  "rebang-today": today,
  "rebang-weekly": weekly,
  "rebang-monthly": monthly,
})
