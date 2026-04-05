// src/types/index.ts
// Snappshot 핵심 타입 정의

/** 네비게이션 타입 */
export type NavigationType = 'stack' | 'tab' | 'drawer' | 'mixed';

/** 화면 정의 */
export interface ScreenDef {
  name: string;
  route: string;
  type: 'stack' | 'tab' | 'modal';
  components: string[];
  description: string;
  aiPrompt?: string; // Phase 3: 특수 AI 분석을 위한 동적 프롬프트
}

/** 앱 기능 플래그 */
export type FeatureFlag = 'auth' | 'api' | 'storage' | 'push' | 'camera' | 'location' | 'ai';

/** 테마 설정 */
export interface ThemeConfig {
  primaryColor: string;
  backgroundColor: string;
  textColor: string;
  accentColor: string;
  mode: 'light' | 'dark';
}

/** 앱 블루프린트 — Analyzer의 최종 출력물 */
export interface AppBlueprint {
  appName: string;
  packageName: string;
  description: string;
  screens: ScreenDef[];
  navigation: NavigationType;
  features: FeatureFlag[];
  theme: ThemeConfig;
}

/** 생성 옵션 */
export interface CreateOptions {
  prompt: string;
  outputDir: string;
  tech: 'react-native';
  verbose: boolean;
}
