# UI 가이드: AI 뉴스 수집기

기능 요구사항은 `PRD.md`가 기준이고, 이 문서는 화면의 모양과 동작을 정한다. **(예정)** 표시는 아직 구현하지 않은 부분이다.

## 1. 디자인 원칙

- **읽기 우선:** 제목과 요약이 가장 잘 보여야 한다. 장식은 최소로 한다.
- **깔끔하게:** 여백으로 구분하고, 테두리는 옅게, 그림자는 약하게 쓴다.
- **색은 하나만 강조:** 파란색(`primary`)은 누를 수 있는 것과 선택된 것, 앱 이름, 카테고리 배지에만 쓴다.

## 2. 색상

`app/globals.css`의 CSS 변수를 `@theme inline`으로 연결해 쓴다. Tailwind CSS 4라서 `tailwind.config.js`는 없다. 다크 모드는 `prefers-color-scheme`에 따라 변수 값이 바뀌므로 `dark:` 클래스를 따로 쓰지 않는다.

| 토큰 | 라이트 | 다크 | 용도 |
|---|---|---|---|
| `background` | `#f5f8fd` | `#0b1220` | 페이지 배경 |
| `surface` | `#ffffff` | `#121c2e` | 헤더, 카드, 입력란 |
| `foreground` | `#0f1b2d` | `#e6edf8` | 제목, 본문 |
| `muted` | `#52627a` | `#9fb0c8` | 요약, 출처, 날짜, 안내 문구 |
| `line` | `#dde6f3` | `#233049` | 테두리, 구분선 |
| `primary` | `#1d4ed8` | `#8ab4ff` | 주요 버튼, 링크, 선택 상태 |
| `primary-soft` | `#e8f0fe` | `#1b2b4b` | 배지, 호버 배경 |
| `danger` | `#b42318` | `#ff9b91` | 오류 메시지 |

- `bg-blue-600` 같은 기본 팔레트나 색상 코드를 컴포넌트에 직접 쓰지 않는다.
- `primary` 배경 위의 글자는 `text-surface`를 쓴다(다크 모드에서도 읽힌다).

## 3. 글꼴과 글자 크기

글꼴은 Geist이고, 한글은 Pretendard → Apple SD Gothic Neo → 맑은 고딕 순으로 대체한다. `body`에 `word-break: keep-all`을 적용해 한글 단어가 중간에서 끊기지 않게 한다.

| 요소 | 클래스 |
|---|---|
| 앱 이름 | `text-lg font-bold text-primary` |
| 페이지 제목 | `text-2xl font-bold` |
| 페이지 설명 | `text-muted` |
| 카드 제목 | `text-lg font-bold leading-snug` |
| 카드 요약 | `text-[15px] leading-7 text-muted` |
| 출처·날짜·링크 | `text-sm` |
| 배지 | `text-xs font-semibold` |

## 4. 대시보드 레이아웃 (`/dashboard`, `/`도 같은 화면)

```
┌──────────────────────────────────────────────────────────┐
│ AI 뉴스 수집기                  카테고리 관리   (사용자) │  헤더
├──────────────────────────────────────────────────────────┤
│  최신 AI 뉴스                          [ 뉴스 가져오기 ] │  제목 영역
│  해외 AI 소식을 한국어 요약으로 빠르게 읽어 보세요.      │
│                                                          │
│  (전체) (연구) … (+ 카테고리 추가)    [ 검색어 ] [ 검색 ] │  카테고리·검색
│                                                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                │
│  │ 뉴스 카드 │  │ 뉴스 카드 │  │ 뉴스 카드 │              │  카드 그리드
│  └──────────┘  └──────────┘  └──────────┘                │
└──────────────────────────────────────────────────────────┘
```

| 영역 | 클래스 |
|---|---|
| 헤더 | `flex h-16 items-center justify-between gap-4 border-b border-line bg-surface px-4 sm:px-6` |
| 본문 | `mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6` |
| 제목 영역 | `flex flex-wrap items-end justify-between gap-4` |
| 카테고리·검색 줄 | `mt-8 flex flex-wrap items-start gap-x-4 gap-y-3` |
| 카테고리 탭 | `flex flex-1 basis-96 flex-wrap items-center gap-2` |
| 검색창 | `ml-auto flex w-full items-center gap-2 sm:w-auto` |
| 카드 그리드 | `mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3` |

카드는 모바일에서 1열, `sm`부터 2열, `lg`부터 3열이다.

### 뉴스 총 개수 배지

- 페이지 제목 오른쪽에 "총 N개의 뉴스"를 보여 준다. 자리가 좁으면 아래 줄로 내려간다.
- 선택한 카테고리나 검색어와 상관없이 저장된 전체 개수다(DB에서 센다). 뉴스를 가져오거나 삭제하면 함께 바뀐다.
- 누를 수 없으므로 `primary`를 쓰지 않는다: `rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-muted`
- 세는 동안에는 아무것도 보여 주지 않는다.

### 키워드 검색 (`components/SearchBar.tsx`)

- 카테고리 줄의 오른쪽 끝에 둔다. 자리가 좁으면 아래 줄로 내려간다(모바일에서는 전체 너비).
- '검색' 버튼을 누르거나 Enter를 누를 때만 검색한다. 입력하는 동안에는 바뀌지 않는다.
- 선택한 카테고리 안에서 한국어 제목·요약·원문 제목을 대소문자 구분 없이 찾는다. 카테고리를 바꿔도 검색어는 유지한다.
- 검색 중에는 '초기화' 버튼(보조 버튼)과 "'키워드' 검색 결과 N건"(`role="status"`)을 보여 준다. 빈 검색어로 검색해도 해제된다.
- 결과가 없으면 빈 화면 상자에 "검색 결과가 없습니다."를 보여 준다.
- 검색하면 1페이지로 돌아간다.
- 입력란: `rounded-lg border border-line bg-surface px-4 py-1.5 text-sm` (`aria-label="뉴스 검색어"`), '검색'은 주요 버튼이다.

### 페이지 나누기 (`components/Pagination.tsx`)

- 한 페이지에 카드를 9개까지 보여 준다. 선택한 카테고리와 검색어의 결과를 나눈다.
- 그리드 아래 가운데에 **처음 → 이전 → 페이지 번호 → 다음 → 끝**을 둔다. 한 페이지뿐이면 숨긴다.
- 번호는 첫 페이지, 마지막 페이지, 현재 페이지 앞뒤 2개만 보여 준다. 번호가 이어지지 않는 곳에는 `...`(`text-muted`, 누를 수 없음)을 둔다. 예: `1 ... 48 49 [50] 51 52 ... 100`
- 1페이지에서는 '처음'·'이전'을, 마지막 페이지에서는 '다음'·'끝'을 비활성화한다.
- 버튼은 보조 버튼 모양이고, 현재 페이지는 `border-primary bg-primary text-surface`와 `aria-current="page"`를 쓴다.
- 카테고리를 바꾸면 1페이지로 돌아가고, 페이지를 바꾸면 카테고리 줄 위치로 스크롤한다.

## 5. 카테고리 줄 (`components/CategoryTabs.tsx`)

순서: **전체 → 사용자 카테고리(만든 순) → 미분류 → + 카테고리 추가**

- 추가 버튼은 항상 맨 끝에 둔다.
- 카테고리가 많으면 가로 스크롤 대신 줄을 바꿔, 추가 버튼이 가려지지 않게 한다.
- 처음에는 '전체'가 선택되어 있다.

| 상태 | 클래스 |
|---|---|
| 공통 | `cursor-pointer rounded-full border px-4 py-1.5 text-sm font-semibold transition` |
| 선택 안 됨 | `border-line bg-surface text-muted hover:border-primary/40 hover:text-foreground` |
| 선택됨 | `border-primary bg-primary text-surface` |
| 추가 버튼 | `border-dashed border-primary/50 text-primary hover:bg-primary-soft` |

- 선택된 탭에는 `aria-pressed="true"`를 준다.
- 추가 버튼 글자는 `+ 카테고리 추가`다.

### 카테고리 추가 동작

1. 버튼을 누르면 그 자리가 입력란으로 바뀌고 커서가 들어간다.
2. Enter 또는 '추가'를 누르면 저장하고, 새 탭이 '미분류' 앞에 나타난다.
3. Esc 또는 '취소'를 누르면 버튼으로 돌아간다.
4. 빈 이름은 저장하지 않는다. 이미 있는 이름이면 입력란 아래에 "이미 있는 카테고리입니다."를 보여 준다.

입력란: `rounded-full border border-line bg-surface px-4 py-1.5 text-sm` (`aria-label="새 카테고리 이름"`)

이름 수정과 삭제는 `/categories` 화면에서 한다.

## 6. 뉴스 카드 (`components/NewsCard.tsx`)

위에서 아래 순서: **카테고리 배지(오른쪽 끝에 삭제 버튼) → 한국어 제목 → 요약 → 구분선 → 출처 · 발행일 / 원문 링크**

| 요소 | 클래스 |
|---|---|
| 카드 | `flex h-full flex-col gap-3 rounded-2xl border border-line bg-surface p-6 shadow-sm transition hover:border-primary/40 hover:shadow-md` |
| 배지 줄 | `flex flex-wrap items-start gap-2` |
| 배지 | `rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary` |
| 하단 | `mt-auto flex flex-col gap-3 border-t border-line pt-4 text-sm` |
| 원문 링크 | `shrink-0 font-semibold text-primary hover:underline` |

- 하단에 `mt-auto`를 써서 같은 줄 카드의 하단 위치를 맞춘다.
- 카테고리가 없으면 '미분류'로 표시한다.
- 발행일은 `ko-KR` 긴 형식, 서울 시간대다(예: 2026년 12월 27일).
- 원문 링크는 새 탭으로 열고 `aria-label`에 기사 제목을 넣는다.

### 카드 동작

- **카테고리 변경 (예정):** 배지 위치에 선택 목록(`select`)을 두고 배지처럼 꾸민다.
- **삭제** (`components/DeleteButton.tsx`): 카드 오른쪽 상단의 `✕` 버튼(`aria-label`에 기사 제목). 누르면 확인 없이 DB에서 삭제하고 카드가 사라진다. 삭제 중에는 비활성이며, 실패하면 배지 아래에 "뉴스를 삭제하지 못했습니다."를 보여 준다.
- **노션 저장** (`components/SaveButton.tsx`): 하단의 출처·링크 줄 아래에 보조 버튼을 둔다. 오류 문구는 버튼 옆에 두고, 자리가 좁으면 `flex-wrap`으로 줄을 바꾼다.

| 상태 | 글자 | 비고 |
|---|---|---|
| 기본 | 뉴스 저장 | 보조 버튼 |
| 저장 중 | 저장 중… | 비활성 |
| 저장됨 | 저장됨 ✓ | 비활성 |
| 실패 | 다시 시도 | 오류 문구를 함께 표시 |

## 7. 버튼

| 종류 | 클래스 |
|---|---|
| 주요 (뉴스 가져오기) | `cursor-pointer rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-surface hover:opacity-90` |
| 보조 (뉴스 저장, 취소) | `cursor-pointer rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-semibold text-primary hover:bg-primary-soft` |
| 비활성 | `disabled:cursor-not-allowed disabled:opacity-50` 추가 |

## 8. 로딩·빈 화면·알림

| 상황 | 표시 |
|---|---|
| 목록 로딩 | "불러오는 중…" (`text-muted`) |
| 뉴스 없음 | 점선 상자에 "아직 저장된 뉴스가 없습니다." |
| 선택한 카테고리에 뉴스 없음 | 점선 상자에 "이 카테고리에는 뉴스가 없습니다." |
| 뉴스 가져오는 중 | 버튼 글자 "가져오는 중…", 비활성 |
| 가져오기 완료 | "새 기사 N건을 추가했습니다." |
| 피드 하나 실패 | "The Verge 피드를 읽지 못했습니다."처럼 출처를 밝힌다 |

- 빈 화면 상자: `rounded-2xl border border-dashed border-line bg-surface p-10 text-center text-muted`
- 완료 알림은 `role="status"`, 오류는 `role="alert"`와 `text-danger`를 쓴다.

## 9. 접근성

- 누를 수 있는 것은 `button` 또는 `a`를 쓴다.
- 키보드 포커스가 보여야 한다: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`
- 색만으로 상태를 전달하지 않는다(글자나 `aria-*`를 함께 쓴다).
