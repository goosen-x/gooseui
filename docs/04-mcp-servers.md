# MCP-серверы для UI-библиотек

## Сайт по одному промпту

Передайте агенту с доступом к интернету запрос «Используй https://gooseui.pro/gooseui.md и собери сайт керамической мастерской с выбором даты занятия. Проверь запись на телефоне и компьютере». Для этого варианта установка не нужна.

Для повторного использования в Codex можно установить скилл и подключить публичный сервер через Streamable HTTP.

```bash
npx skills add gooselabs-x/gooseui --skill gooseui -a codex
codex mcp add gooselabs --url https://gooseui.pro/api/mcp
```

В новой сессии укажите `$gooseui` и опишите задачу. В клиентах с поддержкой промптов MCP доступен `build_site` с аргументом `brief`. Обе версии используют один файл [SKILL.md](../skills/gooseui/SKILL.md). Не передавайте секреты в публичный MCP.

Для нового проекта скилл по умолчанию выбирает Next.js App Router, React, TypeScript, Tailwind CSS 4, GooseUI, Lucide React и pnpm. Приоритет имеют пожелания пользователя и стек существующего проекта.

Передайте в `get_site_kit` описание функций на русском или английском в поле `brief`. При необходимости закрепите основной сценарий через `task`. Старые запросы только с `task` продолжают работать. Например, для стоматологии с записью, сравнением фотографий и ответами на частые вопросы отправьте следующий запрос.

```json
{
  "brief": "Сайт стоматологии с записью на приём, галереей до и после и FAQ",
  "packageManager": "pnpm"
}
```

Сервер ищет признаки функций по словам и выражениям. Он возвращает основной сценарий в `task`, компоненты в `components` и команду установки в `command`. Дополнительные варианты в `suggestions` в команду не входят. Сверьте результат с заданием, проверьте пропуски через `search_components` и передайте итоговый список в `get_install_command`.

После составления макета передайте дополнительные действия в `get_site_kit`, например `{"task":"store","interactions":["Наверх","Скопировать адрес","Мобильное меню"],"includeAudit":true}`. Поле `review` подсказывает следующий запрос для каждого действия. Сверьте предложенные компоненты с нужным поведением. Для неизвестных действий повторите поиск по синонимам. В `theme` есть привязки радиусов к токенам темы. При вычислении радиуса вложенной поверхности вычитайте толщину рамки и фактический отступ, ограничивая результат снизу нулём.

В ответе `get_component` поле `behaviorPolicy` описывает проверку поведения. Сначала сверьте компонент с примером из библиотеки. Зафиксируйте в тесте, где он появляется, как реагирует на действие и куда возвращается фокус. Для кнопки «Наверх» прокрутите страницу до середины и проверьте, что кнопка уже доступна, пока футер за пределами окна. Повторите на мобильном экране.

Для проверки используйте `skills/gooseui/scripts/check-controls.mjs` или изучите `audit.source` и сохраните его локально. Запустите из папки сайта с установленным TypeScript. Укажите все каталоги с авторским кодом. Исключайте только проверенные файлы реестра.

```sh
node check-controls.mjs --theme app/globals.css --exclude components/ui --inventory app components
node check-controls.mjs --theme app/globals.css --exclude components/ui --review gooseui-controls.json app components
```

Первая команда выводит список для сверки с реестром. Проверьте происхождение импортов и назначение каждого действия, исправьте замены и сохраните проверенный массив в `gooseui-controls.json`. Не отправляйте его в MCP. Вторая команда нужна при каждой сборке. Она завершится с ошибкой при новом или пропущенном действии, прямой замене компонента или отсутствии привязок радиусов. Просмотрите изменения перед обновлением списка. Автоматически перезаписывать его при сборке нельзя. Отдельно проверяйте визуальные состояния, закрытие окон с анимацией и поведение с клавиатуры.

Проверка учитывает параметры JSX импортированных компонентов UI, включая `className` и `style`. При переходе со старой версии повторно сверьте изменившиеся строки списка с кодом. Даже при первом запуске проверка выявляет явную замену фиксированной позиции у `DialogContent`, `SheetContent` и кнопок возврата к началу страницы. Для отдельной области прокрутки учитывается `target`. Внешние стили, обёртки и вычисляемые значения проверяйте в браузере.

### Проверка готовых экранов

`check-controls.mjs` читает исходный код и не видит, как экран выглядит. Для этого есть `check-screen.mjs`. Программа открывает страницы в установленном Chrome на ширине телефона и компьютера и перечисляет, обо что споткнётся человек: обрезанную таблицу, текст ошибки из журнала, старые данные без пометки, смысл, переданный только цветом, меню из одних значков. К каждому замечанию она называет компонент GooseUI, который это исправляет.

```sh
node check-screen.mjs http://localhost:3000/ http://localhost:3000/orders --lang ru --html screens.html --json screens.json
```

Нужны Node.js 22 и Chrome, пакеты ставить не надо. Страницы открываются в пустом временном профиле, программа ничего не нажимает и никуда не отправляет. Первой укажите главную: программа проверит, говорит ли она о проблемах, которые видны на остальных экранах. Для страниц за входом запустите свой Chrome с `--remote-debugging-port=9222` и добавьте `--connect http://127.0.0.1:9222`. В `screens.html` лежат снимки с пронумерованными местами и вопросы, на которые отвечает только человек или модель, глядя на снимки.

Правила и тексты к ним лежат в `skills/gooseui/scripts/screen-rules.mjs`, сама проверка в `check-screen.mjs` рядом. Одним файлом программа доступна по пути `/gooseui-screen.mjs` и через инструмент `check_screen`. Новому правилу нужны запись в `screen-rules.mjs`, страница в `scripts/gooseui-screen.test.mjs`, на которой оно срабатывает, и прогон по нескольким готовым сайтам, чтобы увидеть лишние срабатывания.

Для проверки самой библиотеки на работающем локальном сервере запустите `node scripts/check-control-states.mjs http://localhost:3003`, подставив адрес сервера. Скрипт проверяет вложенные радиусы в нескольких темах, SVG-метку выбора и закрытие управляемого диалога при сбросе выбранного объекта. Для проверки протокола используйте `pnpm test:mcp` и `node scripts/check-mcp-http.mjs http://localhost:3003`. Веб-версия проверки доступна по пути `/gooseui-audit.mjs`.

## Локальный вариант для разработки GooseUI

Локальный MCP-сервер `gooselabs` работает через stdio. Он читает основной реестр из `public/r` и использует русские и английские описания из навигации. Сервер не запускает команды установки. Для работы не нужны токен и запущенный сайт.

В корне локальной копии GooseUI установите зависимости через `pnpm install --frozen-lockfile`. Выполните `pnpm test:mcp` для проверки. Добавьте в `~/.codex/config.toml` блок со своим абсолютным путём к проекту. Если приложение не видит Node.js в PATH, укажите в `command` полный путь к Node.js из `which node`.

```toml
[mcp_servers.gooselabs]
command = "node"
args = ["--import", "tsx", "scripts/gooselabs-mcp.ts"]
cwd = "/absolute/path/to/goose-ui"
```

Проверьте настройки через `codex mcp get gooselabs`. В новой сессии Codex попробуйте запрос «Найди в GooseUI календарь, покажи исходный код и команду установки через pnpm».

| Инструмент | Пример аргументов | Что возвращает |
| --- | --- | --- |
| `get_site_kit` | `{"task":"store","packageManager":"pnpm"}` | Направление дизайна, подборку компонентов, команду установки и сценарий проверки. Варианты — booking, store, portfolio, dashboard, product и editorial. |
| `check_screen` | `{"findings":["columns-cut"],"language":"ru"}` | Программу для проверки готовых экранов, объяснение каждого замечания, подходящие компоненты с командой установки и вопросы к снимкам. С `includeSource` отдаёт и код. |
| `search_components` | `{"query":"календарь"}` | Названия, описания и ссылки на документацию. Пустой запрос перечисляет каталог, для страниц есть `limit` и `offset`. |
| `get_component` | `{"name":"select","fileIndex":1}` | Зависимости, список файлов и код выбранного файла. Нумерация с нуля. Для продолжения передайте `nextOffset` в параметр `offset`. |
| `get_install_command` | `{"names":["button","calendar"],"packageManager":"pnpm"}` | Команду shadcn для npm, pnpm, yarn или bun. |

После изменений основного реестра выполните `pnpm registry:build` и перезапустите MCP-сервер. Черновики из `public/r-drafts` в поиск не попадают. Версия исходников соответствует локальной сборке. Команда установки обращается к опубликованному реестру `@gooseui`.

## Что такое Model Context Protocol (MCP)

**Model Context Protocol (MCP)** — открытый протокол от Anthropic (ноябрь 2024). Стандартизирует интеграцию AI-систем (Claude, Cursor, GitHub Copilot) с внешними инструментами и сервисами.

### Ключевые концепции

| Концепция      | Описание                                         |
| -------------- | ------------------------------------------------ |
| **MCP Server** | Предоставляет tools, resources, prompts для AI   |
| **MCP Client** | AI-клиент (Claude Code, Cursor, VS Code Copilot) |
| **Transport**  | Способ коммуникации (stdio, HTTP/SSE)            |

### Почему MCP важен для UI-библиотек

MCP решает проблему **галлюцинаций AI** при генерации UI-кода:

- Точная генерация кода с правильными props
- Актуальные примеры из официальной документации
- Экономия токенов (100-500k → эффективные запросы)

---

## ShadCN MCP Server

[shadcn/ui](https://ui.shadcn.com/docs/mcp) предоставляет официальный MCP-сервер.

### Конфигурация для Claude Code

`.mcp.json`:

```json
{
  "mcpServers": {
    "shadcn": {
      "command": "npx",
      "args": ["shadcn@latest", "mcp"]
    }
  }
}
```

### Конфигурация для Cursor

`.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "shadcn": {
      "command": "npx",
      "args": ["shadcn@latest", "mcp"]
    }
  }
}
```

### Конфигурация для VS Code

`.vscode/mcp.json`:

```json
{
  "mcpServers": {
    "shadcn": {
      "command": "npx",
      "args": ["shadcn@latest", "mcp"]
    }
  }
}
```

### Поддержка множественных реестров

```json
{
  "registries": {
    "@acme": "https://acme.com/r/{name}.json",
    "@internal": {
      "url": "https://internal.company.com/{name}.json",
      "headers": {
        "Authorization": "Bearer ${REGISTRY_TOKEN}"
      }
    }
  }
}
```

### Возможности

- **Просмотр**: "Show all available components"
- **Поиск**: "Find a login form"
- **Установка**: "Add the button, dialog, and card"
- **Namespace**: "Install @internal/auth-form"

---

## Другие UI-библиотеки с MCP

### Chakra UI (Официальный)

**URL:** https://chakra-ui.com/docs/get-started/ai/mcp-server

**Установка:**

```bash
claude mcp add chakra-ui -- npx -y @chakra-ui/react-mcp
```

**Инструменты:**

| Инструмент              | Описание                |
| ----------------------- | ----------------------- |
| `list_components`       | Список всех компонентов |
| `get_component_props`   | Детальные props и типы  |
| `get_component_example` | Примеры использования   |
| `get_theme`             | Дизайн-токены           |
| `v2_to_v3_code_review`  | Миграция v2 → v3        |

### Material UI (MUI)

**URL:** https://mui.com/material-ui/getting-started/mcp/

```bash
claude mcp add mui-mcp -- npx -y @mui/mcp@latest
```

### Ant Design (Community)

**URL:** https://playbooks.com/mcp/hannesj/mcp-antd-components

```json
{
  "mcpServers": {
    "antd_components": {
      "command": "npx",
      "args": ["-y", "mcp-antd-components"]
    }
  }
}
```

### Nuxt UI

**URL:** https://ui.nuxt.com/docs/getting-started/ai/mcp

### Magic UI

**URL:** https://magicui.design/docs/mcp

### React Design Systems MCP (Multi-library)

**URL:** https://github.com/agentience/react-design-systems-mcp

Единый сервер с поддержкой:

- AWS Cloudscape (уже)
- Material UI (в разработке)
- Chakra UI (в разработке)
- Ant Design (в разработке)

---

## Создание своего MCP-сервера

### Архитектура

```
┌─────────────────────────────────────────────────────┐
│                    AI Client                         │
│          (Claude Code, Cursor, Copilot)             │
└─────────────────────┬───────────────────────────────┘
                      │ MCP Protocol (stdio/HTTP)
┌─────────────────────▼───────────────────────────────┐
│                  MCP Server                          │
├─────────────────────────────────────────────────────┤
│  Server Layer     │ Handles MCP protocol            │
│  Config Layer     │ Project settings                │
│  API Layer        │ Fetches registry data           │
│  Validation Layer │ Zod schemas                     │
│  Transform Layer  │ Formats data for AI             │
└─────────────────────────────────────────────────────┘
```

### Шаг 1: Инициализация

```bash
mkdir my-ui-mcp-server
cd my-ui-mcp-server
npm init -y
```

**package.json:**

```json
{
  "name": "my-ui-library-mcp",
  "version": "1.0.0",
  "type": "module",
  "bin": {
    "my-ui-mcp": "./dist/server.js"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.13.1",
    "zod": "^3.25.67"
  },
  "devDependencies": {
    "@modelcontextprotocol/inspector": "^0.14.2",
    "tsup": "^8.5.0",
    "tsx": "^4.20.3",
    "typescript": "^5.8.3"
  },
  "scripts": {
    "build": "tsup src/server.ts --format esm --dts",
    "dev": "tsx src/server.ts",
    "inspect": "npx @modelcontextprotocol/inspector tsx src/server.ts"
  }
}
```

### Шаг 2: Конфигурация

**src/lib/config.ts:**

```typescript
export const mcpConfig = {
  projectName: "my-ui-library",
  baseUrl: "https://my-ui-library.com",
  registryUrl: "https://my-ui-library.com/r",
  registryFileUrl: "https://my-ui-library.com/registry.json",
}
```

### Шаг 3: Валидация (Zod)

**src/utils/schemas.ts:**

```typescript
import { z } from "zod"

export const ComponentSchema = z.object({
  name: z.string(),
  type: z.string(),
  description: z.string().optional(),
})

export const ComponentDetailSchema = z.object({
  name: z.string(),
  type: z.string(),
  files: z.array(
    z.object({
      path: z.string(),
      content: z.string(),
    })
  ),
  dependencies: z.array(z.string()).optional(),
})
```

### Шаг 4: API

**src/utils/api.ts:**

```typescript
import { mcpConfig } from "../lib/config.js"
import { ComponentSchema, ComponentDetailSchema } from "./schemas.js"

export async function fetchUIComponents() {
  const response = await fetch(mcpConfig.registryFileUrl)
  const data = await response.json()
  return data.registry
    .filter((item: any) => item.type === "registry:component")
    .map((item: any) => ComponentSchema.parse(item))
}

export async function fetchComponentDetails(name: string) {
  const response = await fetch(`${mcpConfig.registryUrl}/${name}.json`)
  const data = await response.json()
  return ComponentDetailSchema.parse(data)
}
```

### Шаг 5: Основной сервер

**src/server.ts:**

```typescript
#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import { z } from "zod"
import { fetchUIComponents, fetchComponentDetails } from "./utils/api.js"

const server = new McpServer({
  name: "my-ui-library-mcp",
  version: "1.0.0",
})

// Tool 1: Список компонентов
server.tool(
  "list_components",
  "Get all available UI components",
  {},
  async () => {
    const components = await fetchUIComponents()
    return {
      content: [{ type: "text", text: JSON.stringify(components, null, 2) }],
    }
  }
)

// Tool 2: Детали компонента
server.tool(
  "get_component",
  "Get component details",
  { name: z.string().describe("Component name") },
  async ({ name }) => {
    const details = await fetchComponentDetails(name)
    return {
      content: [{ type: "text", text: JSON.stringify(details, null, 2) }],
    }
  }
)

// Tool 3: Поиск
server.tool(
  "search_components",
  "Search components",
  { query: z.string().describe("Search query") },
  async ({ query }) => {
    const components = await fetchUIComponents()
    const filtered = components.filter((c: any) =>
      c.name.toLowerCase().includes(query.toLowerCase())
    )
    return {
      content: [{ type: "text", text: JSON.stringify(filtered, null, 2) }],
    }
  }
)

async function main() {
  const transport = new StdioServerTransport()
  await server.connect(transport)
}

main().catch(console.error)
```

### Шаг 6: Сборка и тестирование

```bash
npm run build
npm run inspect  # MCP Inspector
```

### Шаг 7: Публикация

```bash
npm publish
```

После публикации:

```json
{
  "mcpServers": {
    "my-ui-library": {
      "command": "npx",
      "args": ["-y", "my-ui-library-mcp"]
    }
  }
}
```

---

## Преимущества MCP

### Для разработчиков

| Преимущество  | Описание                                            |
| ------------- | --------------------------------------------------- |
| **Точность**  | AI генерирует код на основе актуальной документации |
| **Время**     | Нет переключения между IDE и документацией          |
| **Токены**    | Эффективные запросы вместо 100-500k токенов         |
| **Примеры**   | Реальные demo из официальных источников             |
| **Установка** | AI сам добавляет компоненты                         |

### Для авторов библиотек

| Преимущество      | Описание                                     |
| ----------------- | -------------------------------------------- |
| **DX**            | Лучший опыт работы с библиотекой             |
| **Поддержка**     | AI отвечает на вопросы по документации       |
| **Использование** | Разработчики используют компоненты правильно |
| **Миграция**      | Инструменты типа `v2_to_v3_code_review`      |
| **Монетизация**   | Интеграция Pro-функций                       |

### Индустриальное принятие

MCP принят:

- **OpenAI** — поддержка в SDK
- **Google DeepMind** — интеграция
- **Block, Apollo** — production
- **Zed, Replit, Codeium, Sourcegraph** — инструменты разработки

---

## Источники

### Официальная документация

- [shadcn/ui MCP Server](https://ui.shadcn.com/docs/mcp)
- [Chakra UI MCP](https://chakra-ui.com/docs/get-started/ai/mcp-server)
- [Material UI MCP](https://mui.com/material-ui/getting-started/mcp/)
- [Model Context Protocol](https://modelcontextprotocol.io/specification/2025-11-25)

### GitHub

- [TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)
- [MCP Starter Template](https://github.com/mnove/mcp-server-starter)

### Туториалы

- [How to build MCP for UI libraries](https://dev.to/mnove/how-to-build-a-mcp-model-context-protocol-server-for-ui-libraries-repo-5ea2)
- [Build MCP Server with TypeScript](https://www.freecodecamp.org/news/how-to-build-a-custom-mcp-server-with-typescript-a-handbook-for-developers/)
- [Introducing MCP (Anthropic)](https://www.anthropic.com/news/model-context-protocol)
