# Snappshot — 기술 아키텍처

## 시스템 개요

```
┌──────────────────────────────────────────────────────────┐
│                      Snappshot CLI                        │
│                                                          │
│  ┌─────────────┐    ┌──────────────┐    ┌──────────────┐ │
│  │  Analyzer    │───▶│  Scaffolder   │───▶│ Orchestrator │ │
│  │             │    │              │    │              │ │
│  │ • 프롬프트   │    │ • 템플릿 엔진  │    │ • WORKFLOW   │ │
│  │   파싱      │    │ • 코드 생성   │    │   생성       │ │
│  │ • UI 분석   │    │ • 의존성 설정  │    │ • REF 연결   │ │
│  │ • 구조 설계  │    │ • 네비게이션   │    │ • 빌드 검증  │ │
│  └─────────────┘    └──────────────┘    └──────────────┘ │
│         │                   │                   │        │
│         ▼                   ▼                   ▼        │
│  ┌─────────────────────────────────────────────────────┐ │
│  │                    출력 디렉토리                      │ │
│  │  project/  ─── 빌드 가능한 RN 프로젝트               │ │
│  │  ref/      ─── 참조 프로젝트 (격리)                  │ │
│  │  WORKFLOW.md ─ 구현 가이드                           │ │
│  └─────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
```

---

## 1단계: Analyzer (분석 엔진)

### 프롬프트 분석
사용자 입력 프롬프트를 파싱하여 앱의 구조를 결정합니다.

```typescript
interface AppBlueprint {
  appName: string;
  description: string;
  screens: ScreenDef[];
  navigation: NavigationType;   // 'stack' | 'tab' | 'drawer' | 'mixed'
  features: FeatureFlag[];      // auth, api, storage, push 등
  theme: ThemeConfig;
}

interface ScreenDef {
  name: string;
  route: string;
  type: 'stack' | 'tab' | 'modal';
  components: string[];         // header, list, form, card 등
  description: string;
}
```

### 프롬프트 → 블루프린트 변환 전략
- **MVP**: 정규식 + 키워드 매칭 기반 로컬 파싱 (AI API 불필요)
- **고도화**: Gemini/GPT API를 통한 자연어 이해 + 구조화된 JSON 출력

---

## 2단계: Scaffolder (스캐폴딩 엔진)

### 생성되는 React Native 프로젝트 구조

```
project/
├── App.tsx                          # 앱 진입점
├── app.json                         # Expo 설정
├── package.json                     # 의존성
├── tsconfig.json                    # TypeScript 설정
├── babel.config.js
├── src/
│   ├── navigation/
│   │   ├── AppNavigator.tsx         # 루트 네비게이터
│   │   ├── TabNavigator.tsx         # (탭 사용 시)
│   │   └── types.ts                 # 네비게이션 타입
│   ├── screens/
│   │   ├── HomeScreen.tsx
│   │   ├── DetailScreen.tsx
│   │   └── ...                      # 프롬프트 기반 동적 생성
│   ├── components/
│   │   ├── common/
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   └── Header.tsx
│   │   └── ...                      # 화면별 컴포넌트
│   ├── hooks/
│   │   └── useAppNavigation.ts
│   ├── services/
│   │   └── api.ts                   # (API 기능 선택 시)
│   ├── store/                       # (상태관리 선택 시)
│   │   └── index.ts
│   ├── theme/
│   │   ├── colors.ts
│   │   ├── typography.ts
│   │   └── index.ts
│   ├── types/
│   │   └── index.ts
│   └── utils/
│       └── index.ts
└── assets/
    └── ...
```

### 템플릿 시스템
- Handlebars 기반 `.hbs` 템플릿 파일 사용
- `{{appName}}`, `{{screens}}`, `{{navigation}}` 등의 변수 치환
- 조건부 블록으로 선택적 기능(auth, API, storage) 포함/제외

---

## 3단계: Orchestrator (오케스트레이션 엔진)

### WORKFLOW.md 생성
인간 개발자와 AI 에이전트 모두를 위한 이중 가이드:

```markdown
## 인간 개발자용 워크플로우
### Step 1: 프로젝트 실행 확인
- `cd project && npm install && npx expo start`
### Step 2: HomeScreen 구현
- 참조: ref/src/screens/Home.tsx (L20-L85)
- 대상: project/src/screens/HomeScreen.tsx
...

## AI 에이전트용 워크플로우  
### Task 1: HomeScreen 구현
- target_file: src/screens/HomeScreen.tsx
- reference_file: ref/src/screens/Home.tsx
- instructions: "REF의 컴포넌트 구조를 참고하여 구현..."
```

---

## 기술 스택

| 계층 | 기술 | 선택 이유 |
|------|------|----------|
| **CLI 프레임워크** | Commander.js | 가볍고 직관적인 CLI 구성 |
| **언어** | TypeScript | 타입 안정성 + Node.js 생태계 |
| **템플릿 엔진** | Handlebars | 로직 분리, 조건부 렌더링 |
| **Git 연동** | simple-git | GitHub 레포 클론/분석 |
| **터미널 UX** | chalk + ora | 색상 출력 + 스피너 |
| **AI (고도화)** | Gemini API | 프롬프트 분석, 코드 생성 |
| **번들러** | tsup | 빠른 TypeScript 빌드 |

---

## 확장 포인트

### Reference Projects 연동
```
reference-projects/
├── antigravity-skills/     # AI 에이전트 스킬 참조
├── gstack/                  # 기술 스택 참조
└── community-templates/     # 커뮤니티 기여 템플릿
```

### 플러그인 아키텍처 (Phase 3)
```typescript
interface FrameworkPlugin {
  name: string;               // 'react-native' | 'kmp' | 'flutter'
  templateDir: string;        // 템플릿 디렉토리 경로
  scaffold(blueprint: AppBlueprint): Promise<void>;
  validate(): Promise<boolean>;  // 빌드 가능 여부 검증
}
```
