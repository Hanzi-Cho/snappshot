// src/analyzer/promptParser.ts
// 프롬프트를 파싱하여 AppBlueprint를 생성하는 분석 엔진

import type { AppBlueprint, ScreenDef, NavigationType, FeatureFlag, ThemeConfig } from '../types/index.js';

/** 화면 이름으로 자주 쓰이는 키워드 매핑 */
const SCREEN_KEYWORDS: Record<string, { route: string; type: 'stack' | 'tab'; components: string[]; description: string }> = {
  // 탭 기반 화면
  'home':     { route: 'Home',     type: 'tab',   components: ['header', 'list', 'fab'],       description: '메인 홈 화면' },
  'feed':     { route: 'Feed',     type: 'tab',   components: ['header', 'list', 'card'],      description: '피드/타임라인 화면' },
  'search':   { route: 'Search',   type: 'tab',   components: ['searchbar', 'list', 'filter'], description: '검색 화면' },
  'explore':  { route: 'Explore',  type: 'tab',   components: ['searchbar', 'grid', 'card'],   description: '탐색 화면' },
  'profile':  { route: 'Profile',  type: 'tab',   components: ['avatar', 'stats', 'list'],     description: '프로필 화면' },
  'settings': { route: 'Settings', type: 'tab',   components: ['list', 'toggle'],              description: '설정 화면' },
  'chat':     { route: 'Chat',     type: 'tab',   components: ['list', 'input', 'message'],    description: '채팅 목록 화면' },
  'mypage':   { route: 'MyPage',   type: 'tab',   components: ['avatar', 'list', 'button'],    description: '마이페이지' },
  'dashboard':{ route: 'Dashboard',type: 'tab',   components: ['chart', 'card', 'stats'],      description: '대시보드 화면' },
  'calendar': { route: 'Calendar', type: 'tab',   components: ['calendar', 'list'],            description: '캘린더 화면' },
  'map':      { route: 'Map',      type: 'tab',   components: ['map', 'marker', 'card'],       description: '지도 화면' },
  'cart':     { route: 'Cart',     type: 'tab',   components: ['list', 'total', 'button'],     description: '장바구니 화면' },
  'orders':   { route: 'Orders',   type: 'tab',   components: ['list', 'card', 'badge'],       description: '주문 내역 화면' },
  'routine':  { route: 'Routine',  type: 'tab',   components: ['list', 'card', 'button'],      description: '루틴 관리 화면' },
  'diet':     { route: 'Diet',     type: 'tab',   components: ['list', 'stats', 'button'],     description: '식단 기록 화면' },
  'history':  { route: 'History',  type: 'tab',   components: ['list', 'chart'],               description: '활동 기록/히스토리 화면' },
  'community':{ route: 'Community',type: 'tab',   components: ['header', 'list', 'card'],      description: '커뮤니티 게시판' },
  'mbti':     { route: 'MBTI',     type: 'stack', components: ['input', 'button', 'card'],     description: 'MBTI 설정 및 검사 화면' },
  'matching': { route: 'Matching', type: 'tab',   components: ['avatar', 'stats', 'card'],     description: '커플 궁합 및 매칭 화면' },
  'result':   { route: 'Result',   type: 'stack', components: ['chart', 'text', 'button'],     description: '분석 결과 상세 화면' },

  // 스택 기반 화면
  'login':    { route: 'Login',    type: 'stack', components: ['input', 'button', 'link'],     description: '로그인 화면' },
  'signup':   { route: 'SignUp',   type: 'stack', components: ['input', 'button', 'checkbox'], description: '회원가입 화면' },
  'register': { route: 'Register', type: 'stack', components: ['input', 'button', 'checkbox'], description: '회원가입 화면' },
  'detail':   { route: 'Detail',   type: 'stack', components: ['image', 'text', 'button'],     description: '상세 화면' },
  'chatroom': { route: 'ChatRoom', type: 'stack', components: ['messagelist', 'input', 'send'],description: '채팅방 화면' },
  'notification':{ route: 'Notification', type: 'stack', components: ['list', 'badge'],        description: '알림 화면' },
  'onboarding':{ route: 'Onboarding', type: 'stack', components: ['image', 'text', 'button'],  description: '온보딩 화면' },
};

/** 기능 키워드 매핑 */
const FEATURE_KEYWORDS: Record<string, FeatureFlag> = {
  '로그인': 'auth', 'login': 'auth', 'auth': 'auth', '인증': 'auth', 'signup': 'auth',
  'api': 'api', 'network': 'api', '서버': 'api', 'backend': 'api', '네트워크': 'api',
  'storage': 'storage', '저장': 'storage', 'database': 'storage', 'db': 'storage', 'cache': 'storage',
  'push': 'push', '알림': 'push', 'notification': 'push', '푸시': 'push',
  'camera': 'camera', '카메라': 'camera', '사진': 'camera', 'photo': 'camera',
  'location': 'location', '위치': 'location', '지도': 'location', 'map': 'location', 'gps': 'location',
  'mbti': 'ai', '사주': 'ai', '궁합': 'ai', 'ai': 'ai', '분석': 'ai', '추천': 'ai', // Phase 3: AI 기능
};

/** 한글 화면 이름 → 영문 키 매핑 */
const KR_SCREEN_MAP: Record<string, string> = {
  '홈': 'home', '메인': 'home', '피드': 'feed', '타임라인': 'feed',
  '검색': 'search', '탐색': 'explore', '프로필': 'profile', '마이페이지': 'mypage',
  '설정': 'settings', '채팅': 'chat', '메시지': 'chat', '대시보드': 'dashboard',
  '캘린더': 'calendar', '일정': 'calendar', '지도': 'map', '장바구니': 'cart',
  '주문': 'orders', '로그인': 'login', '회원가입': 'signup', '상세': 'detail',
  '알림': 'notification', '온보딩': 'onboarding', '채팅방': 'chatroom',
  '루틴': 'routine', '식단': 'diet', '운동': 'history', '커뮤니티': 'community',
  '기록': 'history', '게시판': 'community',
  'mbti': 'mbti', '궁합': 'matching', '커플': 'matching', '결과': 'result',
};

/**
 * 프롬프트 문자열을 분석하여 AppBlueprint를 생성합니다.
 */
export function parsePrompt(prompt: string): AppBlueprint {
  const lowerPrompt = prompt.toLowerCase();
  const screens = extractScreens(lowerPrompt, prompt);
  const navigation = determineNavigation(screens);
  const features = extractFeatures(lowerPrompt);
  const appName = extractAppName(prompt);

  return {
    appName,
    packageName: toPackageName(appName),
    description: prompt,
    screens: screens.length > 0 ? screens : getDefaultScreens(),
    navigation,
    features,
    theme: getDefaultTheme(),
  };
}

/** 프롬프트에서 화면 목록 추출 */
function extractScreens(lowerPrompt: string, originalPrompt: string): ScreenDef[] {
  const found = new Map<string, ScreenDef>();

  const determineAiPrompt = (key: string): string | undefined => {
    if (key === 'mbti' || key === 'matching' || key === 'result') {
      return "너는 전문적인 심리 및 커플 상담사야. 사용자가 입력한 두 사람의 정보(MBTI 등)를 바탕으로, [성격 차이], [잘 맞는 부분], [관계 발전을 위한 조언] 이렇게 3가지 파트로 나누어 마크다운이나 간단한 텍스트로 궁합 리포트를 작성해줘. 출력은 반드시 리포트 내용만 간결하게 생성해야 해.";
    }
    if (lowerPrompt.includes('추천') || lowerPrompt.includes('분석')) {
      return "사용자의 입력값을 바탕으로 유용한 분석 결과 및 3가지 추천 사항을 간결한 한국어로 정리해줘. 시스템 메시지나 인사말 없이 본론만 출력해.";
    }
    return undefined;
  };

  // 1. 한글 키워드 매칭
  for (const [kr, en] of Object.entries(KR_SCREEN_MAP)) {
    if (lowerPrompt.includes(kr) && SCREEN_KEYWORDS[en] && !found.has(en)) {
      const def = SCREEN_KEYWORDS[en];
      found.set(en, {
        name: `${def.route}Screen`,
        route: def.route,
        type: def.type,
        components: def.components,
        description: def.description,
        aiPrompt: determineAiPrompt(en),
      });
    }
  }

  // 2. 영문 키워드 매칭
  for (const [key, def] of Object.entries(SCREEN_KEYWORDS)) {
    if (lowerPrompt.includes(key) && !found.has(key)) {
      found.set(key, {
        name: `${def.route}Screen`,
        route: def.route,
        type: def.type,
        components: def.components,
        description: def.description,
        aiPrompt: determineAiPrompt(key),
      });
    }
  }

  return Array.from(found.values());
}

/** 화면 구성에 따라 네비게이션 타입 결정 */
function determineNavigation(screens: ScreenDef[]): NavigationType {
  const tabCount = screens.filter(s => s.type === 'tab').length;
  const stackCount = screens.filter(s => s.type === 'stack').length;

  if (tabCount >= 2 && stackCount >= 1) return 'mixed';
  if (tabCount >= 2) return 'tab';
  return 'stack';
}

/** 프롬프트에서 기능 플래그 추출 */
function extractFeatures(lowerPrompt: string): FeatureFlag[] {
  const features = new Set<FeatureFlag>();
  for (const [keyword, flag] of Object.entries(FEATURE_KEYWORDS)) {
    if (lowerPrompt.includes(keyword)) {
      features.add(flag);
    }
  }
  return Array.from(features);
}

/** 프롬프트에서 앱 이름 추출 */
function extractAppName(prompt: string): string {
  // "XXX 앱" 패턴 매칭
  const krMatch = prompt.match(/(.+?)\s*앱/);
  if (krMatch) return krMatch[1].trim().replace(/\s+/g, '');

  // "XXX app" 패턴 매칭
  const enMatch = prompt.match(/(.+?)\s*app/i);
  if (enMatch) return enMatch[1].trim().replace(/\s+/g, '');

  // 첫 3단어 추출
  const words = prompt.split(/[\s,]+/).filter(w => w.length > 0).slice(0, 3);
  return words.join('') || 'MyApp';
}

/** 앱 이름 → 패키지 이름 변환 */
function toPackageName(appName: string): string {
  return appName
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    || 'myapp';
}

/** 기본 화면 세트 (프롬프트에서 화면을 인식하지 못한 경우) */
function getDefaultScreens(): ScreenDef[] {
  return [
    { name: 'HomeScreen',    route: 'Home',    type: 'tab',   components: ['header', 'list'],       description: '메인 홈 화면' },
    { name: 'ProfileScreen', route: 'Profile', type: 'tab',   components: ['avatar', 'stats'],      description: '프로필 화면' },
    { name: 'SettingsScreen',route: 'Settings',type: 'stack', components: ['list', 'toggle'],       description: '설정 화면' },
  ];
}

/** 기본 테마 */
function getDefaultTheme(): ThemeConfig {
  return {
    primaryColor: '#6366F1',    // Indigo
    backgroundColor: '#0F172A', // Dark slate
    textColor: '#F8FAFC',       // Near white
    accentColor: '#22D3EE',     // Cyan
    mode: 'dark',
  };
}
