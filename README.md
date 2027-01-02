/# AI 뉴스 수집기

해외 AI 뉴스를 필요할 때마다 RSS로 모아 Claude가 한국어로 번역·요약·분류하고, 카드로 보여 주는 웹앱입니다. 마음에 드는 기사는 버튼 한 번으로 노션에 저장합니다.

## 주요 기능

- **뉴스 가져오기:** TechCrunch AI와 The Verge AI 피드에서 지난 24시간의 기사를 읽습니다. 이미 저장한 기사는 Claude에 다시 보내지 않습니다.
- **번역·요약·분류:** 새 기사의 한국어 제목과 요약을 만들고 내 카테고리로 분류합니다.
- **카테고리:** 첫 로그인 때 기본 카테고리가 생기며, 직접 추가할 수 있습니다. 탭으로 걸러 봅니다.
- **페이지 나누기:** 한 페이지에 카드를 9개씩 보여 줍니다.
- **노션 저장:** 카드의 '뉴스 저장' 버튼으로 노션 데이터베이스에 한 행을 만듭니다.
- **사용자별 데이터:** Clerk로 로그인하며, 기사와 카테고리는 사용자마다 따로 관리합니다.

아직 없는 기능: 카테고리 수정·삭제 화면, 카드에서 카테고리 바꾸기.

## 기술 스택

| 구분 | 사용 기술 |
|---|---|
| 프레임워크 | Next.js 16 (App Router), React 19, TypeScript |
| 스타일 | Tailwind CSS 4 |
| 인증 | Clerk |
| 데이터베이스 | Neon Postgres, Drizzle ORM |
| AI | Claude API (`claude-sonnet-5-5`) |
| RSS | rss-parser |
| 노션 | Notion MCP 서버 (`@notionhq/notion-mcp-server`), MCP SDK |

## 시작하기

Node.js 20.9 이상과 Clerk, Neon, Anthropic, Notion 계정이 필요합니다.

### 1. 설치

```bash
git clone https://github.com/yky1640-prog/ai-news-app.git
cd ai-news-app
npm install
```

### 2. 환경 변수

프로젝트 루트에 `.env.local`을 만듭니다. 이 파일은 커밋하지 않습니다.

```bash
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

# Neon (`neon env pull`로 채울 수 있습니다)
DATABASE_URL=
DATABASE_URL_UNPOOLED=

# Claude
ANTHROPIC_API_KEY=

# Notion
NOTION_TOKEN=
NOTION_DATABASE_ID=
```

로컬에서는 `ANTHROPIC_API_KEY` 대신 `ant auth login` 로그인을 써도 됩니다. 이때는 `ANTHROPIC_API_KEY` 줄을 지웁니다.

### 3. 데이터베이스 스키마 적용

```bash
npx drizzle-kit push
```

### 4. 노션 설정

1. [통합 설정](https://www.notion.so/profile/integrations)에서 내부 통합을 만들고 토큰을 `NOTION_TOKEN`에 넣습니다.
2. 아래 속성을 가진 데이터베이스를 만듭니다. 이름과 타입이 정확히 같아야 합니다.

   | 속성 | 타입 | 저장되는 값 |
   |---|---|---|
   | 제목 | 제목(title) | 한국어 제목 |
   | 요약 | 텍스트 | 한국어 요약 |
   | 카테고리 | 선택(select) | 카테고리 이름 |
   | 출처 | URL | 원문 링크 |
   | 날짜 | 날짜 | 발행일 |

3. 데이터베이스의 `···` → **연결**에서 만든 통합을 추가합니다.
4. 데이터베이스 ID(데이터베이스 URL의 32자리 값)를 `NOTION_DATABASE_ID`에 넣습니다.

### 5. 실행

```bash
npm run dev
```

http://localhost:3000 을 열고 로그인한 뒤 **뉴스 가져오기**를 누릅니다.

## 명령어

| 명령 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 |
| `npm run build` | 프로덕션 빌드 (타입 검사 포함) |
| `npm run start` | 빌드 결과 실행 |
| `npm run lint` | ESLint |
| `npx drizzle-kit push` | `db/schema.ts`를 Neon에 적용 |

## 폴더 구조

```
app/          페이지와 Server Action
components/   화면 컴포넌트
db/           Drizzle 연결과 스키마
lib/          RSS 수집, Claude 호출, 노션 저장
proxy.ts      Clerk 인증 (Next.js 16에서 middleware.ts를 대신함)
```

## 배포 시 주의

노션 저장은 Notion MCP 서버를 stdio 자식 프로세스로 띄우므로, 계속 실행되는 Node 서버에서만 동작합니다. 서버리스 환경에 배포하려면 MCP 서버를 HTTP 모드로 따로 띄우고 `StreamableHTTPClientTransport`를 사용해야 합니다.

## 문서

- [PRD.md](PRD.md): 기능 요구사항과 데이터 모델
- [ui.md](ui.md): UI 가이드
