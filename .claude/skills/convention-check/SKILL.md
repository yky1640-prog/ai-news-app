---
name: convention-check
description: 커밋 전 변경된 코드를 검토한다. 코딩 컨벤션 준수 여부와 코드 품질을 점검한다.
disable-model-invocation: true
allowed-tools: Bash(git *)
---

# 컨벤션 검사

현재 브랜치에서 변경된 코드를 가져온 후
[conventions.md](conventions.md)의 규칙을 기준으로 변경된 코드의 각 항목을 '통과' 또는 '개선 필요'로 표시해 줘.
'개선 필요' 항목이 있으면 어떻게 수정해야 하는지 코드 예시와 함께 알려 줘.
모든 항목이 '통과'라면 '커밋 준비가 완료되었습니다!'를 출력해.

## 변경된 코드 가져오기

Bash 도구로 실행한다.

- `git diff --merge-base main` — `main`에서 갈라진 뒤의 변경(커밋한 것과 안 한 것 모두). `main` 브랜치에서는 커밋하지 않은 변경만 나온다.
- `git ls-files --others --exclude-standard --full-name :/` — 아직 추적하지 않는 새 파일. 나온 파일은 내용을 읽어 함께 검토한다.

변경된 코드가 없으면 검토할 것이 없다고 알리고 끝낸다.

## 참조 파일

- 검토 기준: [conventions.md](conventions.md)
