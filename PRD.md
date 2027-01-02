# PRD: AI 뉴스 수집기

## 1. 개요

### 1.1 목적
해외 AI 뉴스를 필요할 때마다 RSS로 모아 Claude가 한국어로 번역·요약하고 카테고리별로 분류해 카드 형태로 보여주는 웹앱. 마음에 드는 뉴스는 버튼 한 번으로 노션에 저장한다.

### 1.2 대상 사용자
해외 AI 동향을 한국어로 빠르게 파악하고, 중요한 기사를 노션에 모아 두고 싶은 개인 사용자.

### 1.3 뉴스 소스
| 소스 | RSS URL |
|---|---|
| TechCrunch AI | https://techcrunch.com/category/artificial-intelligence/feed/ |
| The Verge AI | https://www.theverge.com/rss/ai-artificial-intelligence/index.xml |

## 2. 기술 스택
| 영역 | 기술 |
|---|---|
| 프레임워크 | Next.js (App Router, TypeScript), Tailwind CSS |
| 로그인 | Clerk |
| 데이터베이스 | Neon (Postgres), Drizzle ORM |
| 번역·요약·분류 | Claude API (`@anthropic-ai/sdk`, 모델 `claude-sonnet-5-5`) |
| RSS 파싱 | `rss-parser` |
| 노션 저장 | 공식 Notion MCP 서버 (`@notionhq/notion-mcp-server`) + `@modelcontextprotocol/sdk` 클라이언트 |

## 3. 기능 요구사항

### F1. 로그인
- 앱에 들어오면 먼저 로그인해야 한다. 로그인하지 않은 사용자는 Clerk 로그인 화면으로 보낸다.
- 로그인 페이지를 뺀 모든 페이지와 Server Action을 보호한다(`middleware.ts`의 `clerkMiddleware`).
- 데이터는 Clerk `userId` 기준으로 사용자마다 분리한다.

### F2. 뉴스 가져오기
> 번역 전에 저장한 기사는 다음 가져오기에서 함께 번역한다. Claude 호출은 한 번에 최대 30건이며, 실패한 묶음은 저장하지 않고 알린다.

- 메인 화면의 **'뉴스 가져오기'** 버튼을 누르면 다음이 실행된다.
  1. 두 RSS 피드를 읽어 지난 24시간 안에 발행된 기사만 고른다.
  2. 원문 URL로 중복을 거른다. 이미 DB에 있는 기사는 건너뛴다.
  3. 새 기사를 묶어서 Claude에 보낸다. 입력은 원문 제목, 본문 발췌, 사용자의 카테고리 목록이다.
  4. Claude는 기사마다 JSON 스키마(structured output)로 답한다.
     - `titleKo`: 한국어 제목
     - `summaryKo`: 한국어 요약 3~4문장
     - `category`: 사용자 카테고리 중 하나. 맞는 것이 없으면 '미분류'
  5. 결과를 DB에 저장하고 목록을 새로 고친다.
- 가져오는 동안 버튼은 로딩 상태로 바뀐다. 끝나면 새로 추가된 기사 수를 알려 준다.
- 피드 하나가 실패해도 나머지 피드는 처리하고 실패 사실을 알린다.

### F3. 뉴스 카드 목록
- 카드 항목: 한국어 제목, 요약, 출처, 발행일, 원문 링크, 카테고리 배지, '뉴스 저장' 버튼, 삭제(X) 버튼
- 최신 발행일 순으로 정렬한다.
- 대시보드 상단에 저장된 뉴스의 총 개수를 "총 N개의 뉴스"로 보여 준다.
- 한 페이지에 카드를 9개씩 보여 주고, 아래의 페이지 번호로 이동한다. 카테고리를 바꾸면 1페이지부터 보여 준다.
- 카드에서 카테고리를 직접 바꿀 수 있다.
- 카드 오른쪽 상단의 X 버튼을 누르면 그 뉴스를 DB에서 삭제한다. 노션에 저장한 행은 남는다.

### F4. 카테고리 필터
- 목록 위에 카테고리 탭을 둔다: **전체**, 사용자 카테고리들, **미분류**
- 탭을 고르면 해당 카테고리의 뉴스만 보인다.
- 카테고리 줄 오른쪽 끝의 검색창에 키워드를 입력하고 '검색' 버튼이나 Enter를 누르면, 선택한 카테고리 안에서 한국어 제목·요약·원문 제목에 키워드가 든 뉴스만 보인다.

### F5. 카테고리 관리 (`/categories`)
- 카테고리를 추가·이름 수정·삭제할 수 있다.
- 처음 로그인하면 기본 카테고리를 만든다: LLM/모델, 투자/비즈니스, 정책/규제, 제품/서비스, 연구, 기타
- 같은 사용자 안에서 카테고리 이름은 겹칠 수 없다.
- 카테고리를 바꿔도 이미 가져온 뉴스는 다시 분류하지 않는다. 새 카테고리 목록은 다음 가져오기부터 적용된다.
- 카테고리를 삭제하면 그 카테고리의 뉴스는 '미분류'로 옮겨진다.

### F6. 노션 저장
- 카드의 **'뉴스 저장'** 버튼을 누르면 그 뉴스를 노션 데이터베이스에 한 행으로 저장한다.
- 저장은 서버에서 Notion MCP 서버의 페이지 생성 도구를 호출해 처리한다. 서버를 시작할 때 `listTools()`로 도구 이름을 확인한다.
- 노션 계정은 하나로 고정한다(`NOTION_TOKEN`, `NOTION_DATABASE_ID`).
- 노션 데이터베이스 속성:

| 속성 | 타입 | 값 |
|---|---|---|
| 제목 | title | 한국어 제목 |
| 요약 | rich_text | 한국어 요약 |
| 카테고리 | select | 카테고리 이름 |
| 출처 | url | 원문 링크 |
| 날짜 | date | 발행일 |

- 저장에 성공하면 노션 페이지 ID를 DB에 기록한다. 버튼은 '저장됨'으로 바꾸고 다시 누를 수 없게 한다.
- 실패하면 오류 메시지를 보여 주고 다시 시도할 수 있게 한다.

## 4. 데이터 모델 (Drizzle, `db/schema.ts`)

### categories
| 컬럼 | 타입 | 비고 |
|---|---|---|
| id | serial PK | |
| userId | text | Clerk 사용자 ID |
| name | text | (userId, name)은 유일 |
| createdAt | timestamp | |

### articles
| 컬럼 | 타입 | 비고 |
|---|---|---|
| id | serial PK | |
| userId | text | Clerk 사용자 ID |
| source | text | techcrunch / theverge |
| url | text | (userId, url)은 유일 |
| originalTitle | text | 원문 제목 |
| author | text, null 허용 | 원문 기사의 작성자. 피드에 없으면 null |
| titleKo | text | 한국어 제목 |
| summaryKo | text | 한국어 요약 |
| categoryId | integer FK, null 허용 | null이면 미분류. 카테고리 삭제 시 set null |
| publishedAt | timestamp | |
| notionPageId | text, null 허용 | 노션에 저장한 페이지 ID |
| createdAt | timestamp | |

## 5. 화면 구성
- **`/`**: 헤더(앱 이름, 카테고리 관리 링크, 사용자 메뉴), '뉴스 가져오기' 버튼, 카테고리 탭, 뉴스 카드 그리드
- **`/categories`**: 카테고리 목록, 추가 입력란, 항목별 수정·삭제
- **`/sign-in`**: Clerk 로그인

## 6. 프로젝트 구조 (주요 파일)
```
app/
  layout.tsx              # ClerkProvider
  page.tsx                # 뉴스 목록, 필터, 가져오기 버튼
  categories/page.tsx     # 카테고리 관리
  sign-in/[[...sign-in]]/page.tsx
  actions/
    news.ts               # fetchNews, updateArticleCategory
    categories.ts         # add / rename / delete
    notion.ts             # saveToNotion
components/
  NewsCard.tsx
  CategoryTabs.tsx
  FetchButton.tsx
lib/
  rss.ts                  # RSS 수집, 중복 제거
  claude.ts               # 번역·요약·분류
  notion-mcp.ts           # MCP 클라이언트로 Notion MCP 서버 호출
db/
  index.ts                # neon-http + drizzle
  schema.ts
drizzle.config.ts
middleware.ts
```

## 7. 환경 변수 (`.env.local`)
| 이름 | 용도 |
|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Clerk |
| `DATABASE_URL` | Neon 연결 문자열 |
| `ANTHROPIC_API_KEY` | Claude API |
| `NOTION_TOKEN` | 노션 통합 토큰 |
| `NOTION_DATABASE_ID` | 저장 대상 노션 데이터베이스 |

## 8. 제약과 주의사항
- **MCP 실행 방식:** Notion MCP 서버를 stdio로 띄우는 방식은 로컬과 일반 Node 서버에서만 동작한다. Vercel 같은 서버리스에 배포하려면 MCP 서버를 HTTP 모드로 따로 띄우고 클라이언트를 `StreamableHTTPClientTransport`로 바꾼다.
- **노션 권한:** 노션 통합을 대상 데이터베이스에 '연결'해 두어야 저장할 수 있다.
- **비용:** 한 번에 처리하는 기사 수를 제한해(지난 24시간) Claude 비용과 응답 시간을 관리한다. 이미 저장된 기사는 Claude에 다시 보내지 않는다.
- **저작권:** 원문 전체는 저장하지 않는다. 요약과 원문 링크만 보여 준다.

## 9. 범위 밖 (이번 버전에서 하지 않음)
- 자동·주기적 수집(스케줄러)
- 카테고리 변경 후 기존 뉴스 일괄 재분류
- 사용자별 노션 계정 연동(OAuth)
- 다른 뉴스 소스 추가 UI

## 10. 완료 기준 (검증)
1. 로그인하지 않고 접속하면 로그인 화면으로 이동한다.
2. '뉴스 가져오기'를 누르면 한국어 제목·요약·카테고리가 붙은 카드가 나온다. 다시 눌러도 중복 카드가 생기지 않는다.
3. 카테고리 탭을 고르면 해당 뉴스만 보인다.
4. 카테고리를 추가·수정·삭제하면 탭에 바로 반영된다. 삭제된 카테고리의 뉴스는 '미분류'로 간다.
5. '뉴스 저장'을 누르면 노션 데이터베이스에 행이 생기고 버튼이 '저장됨'으로 바뀐다.
6. `npx drizzle-kit push`로 Neon에 스키마가 적용된다.
