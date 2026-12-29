import { format } from "date-fns"
import { zhCN } from "date-fns/locale"
import { Link, createFileRoute } from "@tanstack/react-router"
import { ArrowLeft, ChevronRight, Star } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { useFavorites } from "@/hooks/use-favorites"
import { formatMonthValue, parseDateValue } from "@/lib/date"
import { isFavoritesLoaded } from "@/lib/favorites-store"
import { getLunarLabel } from "@/lib/lunar"

export const Route = createFileRoute("/favorites")({
  component: FavoritesPage,
})

function FavoritesPage() {
  const favorites = useFavorites()
  const loaded = isFavoritesLoaded()
  const dates = [...favorites.keys()].toSorted().flatMap((value) => {
    const date = parseDateValue(value)
    return date ? [{ value, date, note: favorites.get(value) ?? "" }] : []
  })

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            收藏日期
          </h1>
          <p className="text-sm text-muted-foreground">共 {dates.length} 天</p>
        </div>
        <Link
          to="/"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <ArrowLeft />
          返回月视图
        </Link>
      </header>

      {!loaded ? (
        <p className="text-sm text-muted-foreground">加载中…</p>
      ) : dates.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          还没有收藏的日期，在日视图中点击“收藏”即可添加。
        </p>
      ) : (
        <ul className="divide-y rounded-xl border bg-card">
          {dates.map(({ value, date, note }) => (
            <li key={value}>
              <Link
                to="/day/$date"
                params={{ date: value }}
                search={{ month: formatMonthValue(date) }}
                className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-accent"
              >
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <Star className="size-4 fill-amber-400 text-amber-400" />
                    <span className="font-medium">
                      {format(date, "yyyy年M月d日 EEEE", { locale: zhCN })}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {getLunarLabel(date).text}
                    </span>
                  </span>
                  {note && (
                    <span className="pl-6 text-sm break-words text-muted-foreground">
                      备注：{note}
                    </span>
                  )}
                </span>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
