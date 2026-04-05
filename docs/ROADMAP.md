# Snappshot — 로드맵

## Phase 1: MVP (현재)
> 프롬프트 입력 → 빌드 가능한 React Native (Expo) 프로젝트 생성

| 항목 | 목표 |
|------|------|
| 입력 | 텍스트 프롬프트 (앱 설명) |
| 출력 | Expo + TypeScript + React Navigation 프로젝트 |
| 상태 | 빌드 가능 (`npx expo start`) |
| 소요시간 | < 30초 |
| CLI | `snappshot create "소셜 미디어 앱 with 피드, 프로필, 채팅"` |

### 포함 기능
- [x] CLI 인터페이스
- [x] 프롬프트 → 화면 구성 파싱
- [x] React Navigation 자동 설정 (Stack / Tab / Drawer)
- [x] 화면별 기본 컴포넌트 생성
- [x] TypeScript 타입 정의
- [x] 테마 시스템 (colors, typography)
- [x] WORKFLOW.md 인간 개발자용 가이드

---

## Phase 2: AI 연계 & UI 입력
> 스크린샷 입력 지원 + AI 에이전트용 워크플로우

| 항목 | 목표 |
|------|------|
| 추가 입력 | UI 스크린샷 / 목업 이미지 |
| AI 연동 | Gemini Vision API로 UI → 컴포넌트 트리 변환 |
| REF 시스템 | reference-projects/ 자동 연결 |
| 워크플로우 | 인간용 + AI 에이전트용 이중 가이드 |

### 추가 기능
- [ ] Gemini Vision API 연동 (이미지 → 화면 구조 분석)
- [ ] `reference-projects/` 폴더 시스템
  - [ ] antigravity-skills fork 연동
  - [ ] gstack fork 연동
- [ ] AI 에이전트용 구조화된 워크플로우 생성
- [ ] 프롬프트 고도화 (복잡한 앱 구조 지원)

---

## Phase 3: 멀티 프레임워크 & 웹 UI
> KMP, Flutter 지원 + 웹 기반 인터페이스

| 항목 | 목표 |
|------|------|
| 프레임워크 | RN + KMP + Flutter |
| 인터페이스 | CLI + 웹 대시보드 |
| 속도 | < 20초 |
| 커뮤니티 | 템플릿 기여 시스템 |

### 추가 기능
- [ ] KMP (Kotlin Multiplatform) 플러그인
- [ ] Flutter 플러그인
- [ ] 웹 UI 대시보드
- [ ] 템플릿 프리캐싱 (속도 최적화)
- [ ] 커뮤니티 템플릿 마켓플레이스

---

## 마일스톤 타임라인

```
Phase 1 (MVP)          Phase 2 (AI)           Phase 3 (확장)
────────────────────   ────────────────────   ────────────────────
✦ CLI 기본 구현        ✦ Vision API 연동      ✦ KMP / Flutter
✦ RN 템플릿 엔진       ✦ REF 프로젝트 시스템   ✦ 웹 대시보드
✦ 네비게이션 생성       ✦ 이중 워크플로우       ✦ 20초 이내 생성
✦ WORKFLOW.md          ✦ 프롬프트 고도화       ✦ 커뮤니티 템플릿
✦ GitHub 공개          ✦ 고도화 프롬프트       ✦ 플러그인 시스템
```
