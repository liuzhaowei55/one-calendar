# FullCalendar v7 使用规范

本文记录 `one-calendar` 使用 FullCalendar 的约定和官方文档核对结果。当前使用 `@fullcalendar/react@7.2.0`，核对依据为 FullCalendar v7 官方文档（2026-12-29）。后续新增或修改日历功能前先阅读本文；升级 FullCalendar 版本后需要重新核对官方文档并更新本文。

## 官方文档

- [React Component](https://fullcalendar.io/docs/react)
- [CalendarController](https://fullcalendar.io/docs/CalendarController)
- [Stock Themes](https://fullcalendar.io/docs/stock-themes)
- [events (as an array)](https://fullcalendar.io/docs/events-array)
- [Calendar::addEvent](https://fullcalendar.io/docs/Calendar-addEvent)
- [Event Parsing](https://fullcalendar.io/docs/event-parsing)
- [Event Object](https://fullcalendar.io/docs/event-object)
- [height](https://fullcalendar.io/docs/height)
- [dateClick](https://fullcalendar.io/docs/dateClick)
- [eventClick](https://fullcalendar.io/docs/eventClick)
- [datesSet](https://fullcalendar.io/docs/datesSet)
- [Day-Cell Render Hooks](https://fullcalendar.io/docs/day-cell-render-hooks)
- [Slot-Header Render Hooks](https://fullcalendar.io/docs/slot-header-render-hooks)
- [locale](https://fullcalendar.io/docs/locale)

## 安装、插件与样式

- 依赖需要 `@fullcalendar/react` 和 `temporal-polyfill`。
- 插件必须通过子路径导入，例如 `@fullcalendar/react/daygrid`、`@fullcalendar/react/timegrid`、`@fullcalendar/react/interaction`、`@fullcalendar/react/themes/classic`。
- 每个日历至少需要一个提供视图的插件。当前约定：
  - 月视图：`dayGridPlugin` + `interactionPlugin` + `classicThemePlugin`
  - 日视图：`timeGridPlugin` + `classicThemePlugin`
- 主题 CSS 只能在 `src/components/calendar-card.tsx` 中集中引入一次：
  - `@fullcalendar/react/skeleton.css`（必须）
  - `@fullcalendar/react/themes/classic/theme.css`
  - `@fullcalendar/react/themes/classic/palette.css`
- 新页面不要重复引入主题 CSS，也不要改用 FullCalendar 内置 `headerToolbar`；统一使用 `CalendarCard` + `CalendarToolbar`。

## React 状态与事件

- `<FullCalendar>` 的 props 是响应式的。通过 `events` 等 prop 更新日历即可，不要在 prop 变化时手动调用命令式 API 重复同步。
- 通过数组管理事件时使用 `events` prop；`Calendar::addEvent` 只用于需要命令式动态添加单个事件的场景，不要用它替代 prop 驱动的状态。
- 传给 `events` 的静态数组保持模块级引用稳定；切换显示状态时不需要重新创建同一批事件对象。若传入数组，FullCalendar 会检查其中对象及其顺序是否一致。
- 事件字段遵循 [Event Parsing](https://fullcalendar.io/docs/event-parsing)：
  - `start` 为包含的起始时间，`end` 为**排他**结束时间；ICS 的 `DTEND` 及 FullCalendar 的 `end` 都按排他语义处理
  - 全天事件使用不带时间的 `YYYY-MM-DD` 字符串
  - 支持 `title`、`className`、`color`、`contrastColor` 等标准字段
  - 新增事件优先显式使用 `id` 和 `extendedProps`；非标准顶层属性会被 FullCalendar 移入 `extendedProps`
- 节假日事件由 `calendarEvents` 提供；设置加载完成前以及关闭 `showHolidays` 时，`events` 传空数组，避免刷新闪烁。

## Controller 与自定义工具栏

- 通过 `useCalendarController()` 获取 controller，并同时传给 `<FullCalendar controller={controller}>`。
- `CalendarController` 的 `view`、`getDate()` 在日历首次渲染前可能是 `undefined`，访问时必须做空值保护。
- 自定义工具栏只使用文档提供的 controller 方法（如 `prev()`、`next()`、`today()`、`gotoDate()`）和属性。
- `initialDate` 只决定首次加载日期；后续日期切换通过 controller 或 `gotoDate()` 完成，不能依赖 `initialDate` 响应后续变化。
- `datesSet` 适合同步 URL 等外部状态，不要在 `datesSet` 中直接修改已渲染日期的 DOM。
- 自定义 locale 对象必须保持稳定，放在模块顶层或使用 `useMemo`，避免 `useCalendarController` 出现渲染循环。

## 高度与布局

- 页面根容器使用 `h-svh overflow-hidden`，为百分比高度提供确定的高度。
- `CalendarCard` 使用纵向 flex 占满剩余高度；FullCalendar 外层 wrapper 使用 `min-h-0 flex-1`；`<FullCalendar height="100%" />`。
- 不要把 `height="100%"` 直接放在缺少 `min-h-0` 的 flex 子元素上，否则可能撑出容器。
- 日视图使用 `expandRows`、`slotDuration="01:00:00"`、`slotMinHeight={0}` 适配时间网格高度；`expandRows` 仅对 timeGrid/timeline 视图有效。

## 交互处理

- `dateClick` 必须配合 `interactionPlugin`；月视图已启用，日视图目前不需要 `dateClick`。
- `eventClick` 不依赖 `interactionPlugin`。
- 事件没有设置 `url` 时，不会触发默认跳转；如未来添加 `url`，需要按文档处理 `info.jsEvent.preventDefault()`。
- 从事件元素读取日期时，优先使用文档暴露的 `info.event`；依赖 DOM 的 `data-date` 等属性属于内部实现，必须保留回退逻辑。

## 渲染 Hook

当前使用的渲染 Hook 均为 v7 文档支持的能力：

- `dayCellTopContent`：插入日期格顶部内容，React 下返回 JSX
- `dayCellClass`、`dayHeaderClass`：添加类名
- `slotHeaderClass`、`slotHeaderInnerClass`：日视图时间刻度标题样式
- 新功能应优先使用文档中的 Render Hooks，不要依赖未文档化的内部类名或 DOM 结构；项目自定义类名除外（如 `is-weekend`、`is-holiday`）。

## Locale 与起始周

- 中文 locale 从 `@fullcalendar/react/locales/zh-cn` 导入并保持模块级稳定引用。
- 每周起始日通过 `firstDay` 传入，值来自设置 `weekStart`（0=周日，1=周一）。
- `firstDay` 等 prop 会随设置响应式更新。

## 修改日历功能的检查清单

- [ ] 已对照 FullCalendar v7 官方文档确认 API、字段和 Hook 名称
- [ ] 插件与主题 CSS 符合约定，且没有重复引入 CSS 或启用内置工具栏
- [ ] 事件通过响应式 props 管理；只有命令式新增才使用 `addEvent`
- [ ] 事件 `start`/`end` 和全天事件格式正确，`end`/`DTEND` 保持排他语义
- [ ] controller 的 `view`/`getDate()` 已处理 `undefined`
- [ ] 高度布局保持 `h-svh` + `min-h-0 flex-1` + `height="100%"`
- [ ] 使用 `dateClick` 的视图已加载 `interactionPlugin`
- [ ] `datesSet` 只用于状态同步，不用来直接修改日期 DOM
- [ ] 新增渲染逻辑使用文档提供的 Render Hooks 和稳定 locale 引用
- [ ] 已运行 `pnpm typecheck`、`pnpm lint`、`pnpm fmt:check`、`pnpm build`，并在浏览器验证月视图/日视图
