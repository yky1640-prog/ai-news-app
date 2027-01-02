# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md
@ui.md

## 프로젝트

AI 뉴스 수집기(한국어 UI). 요청할 때마다 RSS 피드 두 개(TechCrunch AI, The Verge AI)를 읽고, 새 기사를 Claude가 한국어로 번역·요약해 사용자 카테고리로 분류한 뒤 카드로 보여 준다. 고른 카드는 노션 데이터베이스에 저장한다. **기능, 데이터 모델, 파일 구조, 환경 변수, 완료 기준은 `PRD.md`가 기준이다.** 구현 전에 반드시 읽는다.

**화면의 모양과 동작(색상, 글꼴, 레이아웃, 컴포넌트 스타일)은 `ui.md`가 기준이다.** UI를 만들거나 고치기 전에 반드시 읽고, 디자인 규칙을 바꾸면 `ui.md`도 함께 고친다.

현재 상태: Clerk 로그인과 Neon DB 계층(`db/`, `drizzle.config.ts`, 첫 로그인 시 기본 카테고리 생성)까지 작성했다. 대시보드(`/dashboard`, `/`), 뉴스 가져오기, 카테고리 추가, 노션 저장(`app/actions/notion.ts`), 뉴스 삭제(`app/actions/articles.ts`)까지 있다. 카테고리 수정·삭제 화면(`/categories`), 카드의 카테고리 변경은 아직 없다. Neon 브랜치 설정은 `neon.ts`, 연결 정보는 `.neon`(커밋 안 함)이다.

## 명령어

- `npm run dev` — 개발 서버 (http://localhost:3000)
- `npm run build` — 프로덕션 빌드. 타입 검사도 이것으로 한다
- `npm run lint` — ESLint (flat config, `eslint-config-next`)
- `npx drizzle-kit push` — `db/schema.ts`를 Neon에 적용 (`drizzle.config.ts`에서 `dotenv`로 `.env.local`을 읽어야 함)

테스트 프레임워크는 설치되어 있지 않다.

## 개발 워크플로

새 기능은 `/news-workflow [브랜치 이름]` 명령(`.claude/commands/news-workflow.md`)으로 개발한다.

- **시작:** `main`인지 확인한 뒤(아니면 경고하고 이동 여부를 물음) 새 브랜치를 만든다. 이름을 주지 않으면 개발할 기능을 묻고 영어 소문자-하이픈 형식으로 제안한다.
- **마무리:** `완료` 또는 `done`을 입력하면 변경 파일 목록과 커밋 메시지를 보여 주고, 확인을 받은 뒤 커밋해 `main`에 병합하고 요약한다. push와 브랜치 삭제는 하지 않는다.

## 이전 Next.js와 다른 점

- **Next.js 16.5** — API를 쓰기 전에 `node_modules/next/dist/docs/`를 확인한다(AGENTS.md 참고).
- **`middleware.ts`는 폐기됨 → `proxy.ts` 사용.** Clerk의 `clerkMiddleware`는 프로젝트 루트의 `proxy.ts`에 둔다. PRD.md에는 아직 `middleware.ts`로 적혀 있지만 Next 16 규칙을 따른다.
- `next.config.ts`에 `cacheComponents`와 `partialPrefetching`이 켜져 있다. 인증·요청 데이터를 읽는 페이지(Clerk `auth()`, 사용자별 DB 조회)는 동적이므로 `<Suspense>`로 감싸는 등 캐싱 규칙에 맞게 처리해야 한다. 데이터를 가져오는 페이지를 쓰기 전에 cacheComponents 문서를 읽는다.
- Tailwind CSS 4는 `@tailwindcss/turbopack`으로 동작한다(`tailwind.config.js` 없음).
- 경로 별칭 `@/*`는 프로젝트 루트를 가리킨다(`src/` 없음).

## 아키텍처 (PRD 기준)

- **인증·데이터 분리:** `/sign-in`을 뺀 모든 페이지와 Server Action을 Clerk로 보호한다. `categories`와 `articles`의 모든 행에 Clerk `userId`가 있고, 모든 쿼리는 이 값으로 걸러야 한다. 유일성도 사용자 단위다: `(userId, name)`, `(userId, url)`.
- **가져오기:** 저장된 URL을 뺀 새 기사를 한 번에 최대 30건씩 Claude에 보내고, 묶음마다 저장한다. 번역 전에 저장한 기사(`titleKo = originalTitle`)는 남는 자리만큼 함께 번역한다. 호출이 실패한 묶음은 저장하지 않고 UI에 알린다. 로컬에서는 `ANTHROPIC_API_KEY` 없이 `ant auth login` 로그인으로도 호출된다.
- **가져오기 흐름** (`app/actions/news.ts` → `lib/rss.ts` → `lib/claude.ts`): 두 피드를 읽음(지난 24시간) → Claude를 부르기 *전에* DB에 이미 있는 URL을 제외(비용 관리) → 새 기사를 묶어 Claude를 한 번 호출(`claude-sonnet-5-5`, structured JSON 출력: `titleKo`, `summaryKo`, `category`) → 저장. 피드 하나가 실패해도 다른 피드는 계속 처리하고 실패를 UI에 알린다. 원문 전체는 저장하지 않고 요약과 링크만 저장한다.
- **카테고리:** 처음 로그인하면 기본 카테고리를 만든다(LLM/모델, 투자/비즈니스, 정책/규제, 제품/서비스, 연구, 기타). '미분류'는 행이 아니라 `categoryId = null`이다(FK `on delete set null`). 카테고리를 바꿔도 기존 기사는 다시 분류하지 않는다.
- **노션 저장** (`lib/notion-mcp.ts`): 서버가 `@modelcontextprotocol/sdk`로 `@notionhq/notion-mcp-server`를 stdio로 띄우고, 페이지 생성 도구 이름은 `listTools()`로 확인한다(하드코딩 금지). 고정된 `NOTION_TOKEN` / `NOTION_DATABASE_ID` 하나로 데이터베이스에 한 행을 쓴다. 성공하면 기사에 `notionPageId`를 기록하고 버튼을 '저장됨'으로 바꾼다. stdio 방식은 계속 실행되는 Node 서버에서만 동작한다. 서버리스에 배포하려면 MCP 서버를 HTTP 모드로 띄우고 `StreamableHTTPClientTransport`를 쓴다.
- **DB:** Neon Postgres를 `drizzle-orm/neon-http`로 연결(`db/index.ts`), 스키마는 `db/schema.ts`.

환경 변수(`.env.local`, Neon 값은 `neon env pull`로 채움. `drizzle-kit`은 `DATABASE_URL_UNPOOLED`를 씀): `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `DATABASE_URL`, `ANTHROPIC_API_KEY`, `NOTION_TOKEN`, `NOTION_DATABASE_ID`.
