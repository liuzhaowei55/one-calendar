# AGENTS.md

本文件面向参与 `one-calendar` 开发的 AI Agent 和开发者，说明项目结构、命令约定与实现注意事项；面向用户的功能介绍与启动说明见 `README.md`。

## 项目概览

`one-calendar` 是一个基于 TanStack Start 的日历应用：

- 月视图首页：农历/节气/节日、年月选择器、收藏星标、日期格点击进入日视图
- 日视图 `/day/$date`：单日时间网格，支持收藏、取消收藏、编辑备注
- 收藏列表 `/favorites`：展示所有收藏日期和备注
- 设置弹窗：配置日历起始周（周日/周一）和“显示节假日日历”开关，配置持久化到 SQLite
- 后端使用 SQLite + Drizzle ORM，接口参数和请求体使用 zod 校验

## 技术栈

- TanStack Start（Vite 8）+ TanStack Router + React 19
- Tailwind CSS v4 + shadcn（Base UI）
- FullCalendar React v7 + `temporal-polyfill`
- `lunar-typescript`（农历/节气/节日）
- `ts-ics`（解析 ICS 节假日数据）
- `date-fns`（所有业务日期操作，禁止手写日期计算）
- SQLite（`better-sqlite3`）+ `drizzle-orm` / `drizzle-kit`
- `zod`（请求校验）、`nanoid`（需要随机 ID 时统一使用）
- `oxlint` + `oxfmt` + lefthook + commitlint

## 常用命令

```bash
pnpm dev              # 启动开发服务器，端口 3000
pnpm build            # 生产构建
pnpm lint             # oxlint
pnpm lint:fix         # oxlint 自动修复
pnpm fmt              # oxfmt 格式化
pnpm fmt:check        # oxfmt --check
pnpm typecheck        # tsc --noEmit
pnpm generate-routes  # 重新生成 src/routeTree.gen.ts
pnpm db:generate      # 根据 src/server/schema.ts 生成 Drizzle 迁移
```

提交前 lefthook 会自动执行 oxlint、oxfmt 检查和 commitlint，提交信息需遵循 Conventional Commits。

## 目录结构

```text
src/
  components/
    calendar-card.tsx     # 统一的日历卡片容器与主题 CSS
    calendar-toolbar.tsx   # 统一的日历工具栏与年月选择器
    settings-dialog.tsx    # 日历设置弹窗（起始周、节假日显示）
    ui/                    # shadcn 基础组件（lint/format 忽略）
  hooks/
    use-favorites.ts       # 收藏状态订阅
    use-settings.ts        # 设置状态订阅
  lib/
    date.ts                # date-fns 日期/月份编解码与校验
    ics.ts                 # ICS 日历文件解析
    holidays.ts            # 节假日 ICS 数据与 FullCalendar 事件
    lunar.ts               # 农历标签计算
    favorites-store.ts     # 收藏外部 store（乐观更新）
    settings-store.ts      # 设置外部 store（乐观更新）
  routes/
    __root.tsx             # HTML 外壳、标题、favicon/manifest
    index.tsx              # 首页月视图
    day.$date.tsx          # 日视图与收藏/备注弹窗
    favorites.tsx          # 收藏列表页
    api/favorites.ts       # GET 收藏列表
    api/favorites.$date.ts # PUT/PATCH/DELETE 单日收藏
    api/settings.ts        # GET/PATCH 日历设置
  server/
    db.server.ts           # Drizzle 连接、自动迁移、数据访问函数
    schema.ts              # Drizzle 表定义
    schemas.ts             # zod 请求校验 schema
  routeTree.gen.ts         # 路由生成文件，勿手改
drizzle/                   # 迁移 SQL 与 meta snapshot
data/                      # 本地 SQLite 数据（gitignore，保留 .gitkeep）
public/                    # favicon、logo 与 manifest
docs/                      # 开发规范与专项文档
```

## 关键约定

### UI 组件

- 安装 shadcn 组件：`pnpm dlx shadcn@latest add <component>`
- 组件生成在 `src/components/ui/`，通过 `@/components/ui/<component>` 导入，例如：
  ```tsx
  import { Button } from "@/components/ui/button"
  ```
- `src/components/ui/**` 已被 oxlint 和 oxfmt 忽略，不要手动改写生成的 UI 基础组件

### 数据库

- 数据库文件：`data/one-calendar.db`，连接缓存于 `globalThis.oneCalendarDb`
- 应用启动/首次访问时自动执行 `migrate()`，迁移目录 `drizzle/`
- 修改表结构流程：修改 `src/server/schema.ts` → 执行 `pnpm db:generate` → 检查生成的 SQL → 启动 dev 验证自动迁移
- 现有表：
  - `favorites`：`date` 主键、`note`、`created_at`
  - `settings`：单行设置，包含 `user_id`（当前占位 `"local"`）、`week_start`（0=周日，1=周一）、`show_holidays`（1=显示节假日事件，0=隐藏）
- `settings` 已预留 `user_id` 字段，后续接入账号体系时将 `db.server.ts` 中的 `CURRENT_USER_ID` 替换为当前登录用户 ID

### 日期处理

- 日期解析、格式化、年月计算统一使用 `date-fns`（中文 locale 使用 `date-fns/locale` 的 `zhCN`）
- 中国大陆节假日与调休数据来源：[NateScarlet/holiday-cn](https://github.com/NateScarlet/holiday-cn) 的 iCalendar 文件，年度数据地址为 `https://raw.githubusercontent.com/NateScarlet/holiday-cn/master/<year>.ics`
- 年度数据直接存放在 `src/data/holidays/<year>.ics`，通过 `ts-ics` 的 `convertIcsCalendar` 在 `src/lib/ics.ts` 解析为全天事件，再由 `src/lib/holidays.ts` 整理为 `calendarEvents` 传给 FullCalendar；不要新增 JSON 节假日数据或手写改写 ICS 内容
- ICS 中 `DTEND` 为排他结束日期，`SUMMARY` 以“上班”开头的是调休上班事件，其余为节假日假期事件
- 日期字符串格式：`YYYY-MM-DD`；月份字符串格式：`YYYY-MM`
- 用户输入/路径参数中的日期必须经过 `parseDateValue` 校验

### FullCalendar

- 使用前必须阅读 `docs/fullcalendar.md`，修改日历相关代码需遵循其中的 FullCalendar v7 使用规范与检查清单
- 使用 `@fullcalendar/react@7`，插件通过子路径导入（如 `@fullcalendar/react/daygrid`、`@fullcalendar/react/timegrid`、`@fullcalendar/react/interaction`、`@fullcalendar/react/themes/classic`）
- 月视图通过 `useCalendarController()` + 自定义 `CalendarToolbar` 控制
- 所有日历视图统一使用 `CalendarCard` + `CalendarToolbar`，并关闭 FullCalendar 内置 `headerToolbar`；月视图启用年月选择器，日视图传 `showPicker={false}`。FullCalendar 主题 CSS 已集中在 `CalendarCard` 中引入，新页面不要重复引入或改用内置工具栏
- 页面根容器使用 `h-svh overflow-hidden`，`CalendarCard` 纵向 flex 占满剩余高度，FullCalendar 使用 `height="100%"` 自适应视口，避免页面纵向滚动；日视图通过小时刻度让全天小时数适配高度
- 月视图当前月份同步到 URL `?month=YYYY-MM`，从日视图返回时保留月份
- 起始周由设置提供，通过 FullCalendar 的 `firstDay` 属性传入；节假日事件是否展示由设置 `showHolidays` 控制，关闭时向 `events` 传空数组。设置还在加载时也传空数组，避免刷新页面先闪出节假日再消失

### 前端状态

- 收藏和设置使用模块级外部 store + `useSyncExternalStore`
- 更新操作采用乐观更新，请求失败时回滚并抛出错误
- 数据变更后需要同步后端 API

### API 约定

- 路由文件使用 `createFileRoute(path)({ server: { handlers: { ... } } })`
- 请求体/参数用 zod `safeParse` 校验，失败返回 400 和 `{ error }`
- `src/routes/api/settings.ts`：GET/PATCH 读取和更新设置
- `src/routes/api/favorites*.ts`：收藏列表与单日收藏 CRUD

## 已知注意事项

- 开发服务器使用端口 3000。`TaskStop` 或后台任务结束不一定杀掉 Vite 子进程，启动前可检查：
  ```bash
  lsof -i :3000 -sTCP:LISTEN -t
  ```
  如有旧进程占用，直接终止后再启动，避免命中旧代码或出现 `vite:command-lock`。
- 旧版本数据库（没有 Drizzle `__drizzle_migrations` 记录）无法直接自动迁移；本地开发数据可删除 `data/one-calendar.db*` 后让迁移重建。
- 修改代码/依赖前遵循用户要求：先列命令计划，得到明确指令后再执行（测试验证类操作可直接进行）。
- 验证功能时优先使用无头 Chrome + CDP 或 curl，测试完成后清理测试数据和临时进程/临时文件。
