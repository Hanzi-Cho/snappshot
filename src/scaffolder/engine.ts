// src/scaffolder/engine.ts
// React Native 프로젝트 스캐폴딩 엔진 (Handlebars 템플릿 기반)

import * as fs from 'fs-extra';
import * as path from 'path';
import { fileURLToPath } from 'url';
import Handlebars from 'handlebars';
import type { AppBlueprint, ScreenDef } from '../types/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Handlebars 헬퍼 등록
Handlebars.registerHelper('isDark', (mode: string) => mode === 'dark');
Handlebars.registerHelper('json', (obj: any) => JSON.stringify(obj, null, 2));

/**
 * AppBlueprint를 기반으로 빌드 가능한 React Native (Expo) 프로젝트를 생성합니다.
 */
export async function scaffoldProject(blueprint: AppBlueprint, outputDir: string): Promise<void> {
  const projectDir = path.join(outputDir, 'project');
  const templateDir = path.resolve(__dirname, '../../templates/react-native');

  // 1. 기본 디렉토리 구조 생성
  const dirs = [
    'src/navigation',
    'src/screens',
    'src/components/common',
    'src/hooks',
    'src/services',
    'src/theme',
    'src/types',
    'src/utils',
    'assets',
  ];
  for (const dir of dirs) {
    await fs.ensureDir(path.join(projectDir, dir));
  }

  // 2. 템플릿 기반 파일 생성
  const tabScreens = blueprint.screens.filter(s => s.type === 'tab');
  const hasAi = blueprint.features.includes('ai') || blueprint.screens.some(s => !!s.aiPrompt);

  const context = {
    ...blueprint,
    useTabs: blueprint.navigation === 'tab' || blueprint.navigation === 'mixed',
    tabScreens,
    hasApi: blueprint.features.includes('api'),
    hasAi,
    hasAuth: blueprint.features.includes('auth'),
    hasStorage: blueprint.features.includes('storage'),
    hasDrawer: blueprint.navigation === 'drawer',
    mode: blueprint.theme.mode,
    primaryColor: blueprint.theme.primaryColor,
    backgroundColor: blueprint.theme.backgroundColor,
    textColor: blueprint.theme.textColor,
    accentColor: blueprint.theme.accentColor,
  };

  // 루트 파일들
  await renderTemplate(templateDir, projectDir, 'package.json.hbs', 'package.json', context);
  await renderTemplate(templateDir, projectDir, 'App.tsx.hbs', 'App.tsx', context);
  
  // AI 연동일 경우 템플릿과 환경변수 세팅
  if (hasAi) {
    await renderTemplate(templateDir, projectDir, 'src/hooks/useGemini.ts.hbs', 'src/hooks/useGemini.ts', context);
    await fs.writeFile(path.join(projectDir, '.env.example'), `EXPO_PUBLIC_GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE\n`);
  }

  // 정적 파일 생성 (추후 템플릿화 가능)
  await writeStaticFiles(projectDir, blueprint);

  // 네비게이션
  await renderTemplate(templateDir, projectDir, 'src/navigation/AppNavigator.tsx.hbs', 'src/navigation/AppNavigator.tsx', {
    ...context,
    screens: blueprint.screens.map(s => ({ ...s, isTab: s.type === 'tab' }))
  });
  
  if (context.useTabs) {
    await renderTemplate(templateDir, projectDir, 'src/navigation/TabNavigator.tsx.hbs', 'src/navigation/TabNavigator.tsx', context);
  }

  // 테마
  await renderTemplate(templateDir, projectDir, 'src/theme/colors.ts.hbs', 'src/theme/colors.ts', context);

  // 에셋 복사 (Phase 2 추가)
  const templateAssetsDir = path.join(templateDir, 'assets');
  const projectAssetsDir = path.join(projectDir, 'assets');
  if (await fs.pathExists(templateAssetsDir)) {
    await fs.copy(templateAssetsDir, projectAssetsDir);
  }

  // 화면들 (동적 생성)
  for (const screen of blueprint.screens) {
    const screenContext = {
      ...screen,
      hasHeader: screen.components.includes('header'),
      hasList: screen.components.includes('list'),
      hasCard: screen.components.includes('card'),
      hasInput: screen.components.includes('input'),
      hasButton: screen.components.includes('button'),
      hasAvatar: screen.components.includes('avatar'),
      hasStats: screen.components.includes('stats'),
      hasSearchbar: screen.components.includes('searchbar'),
      hasContent: screen.components.length > 0,
    };
    await renderTemplate(templateDir, projectDir, 'src/screens/Screen.tsx.hbs', `src/screens/${screen.name}.tsx`, screenContext);
  }
}

async function renderTemplate(templateDir: string, projectDir: string, templateFile: string, targetPath: string, context: any) {
  const templatePath = path.join(templateDir, templateFile);
  if (!await fs.pathExists(templatePath)) return;
  
  const templateSource = await fs.readFile(templatePath, 'utf8');
  const template = Handlebars.compile(templateSource);
  const result = template(context);
  
  const targetFullPath = path.join(projectDir, targetPath);
  await fs.ensureDir(path.dirname(targetFullPath));
  await fs.writeFile(targetFullPath, result, 'utf8');
}

async function writeStaticFiles(projectDir: string, bp: AppBlueprint) {
  // app.json
  const appJson = {
    expo: {
      name: bp.appName,
      slug: bp.packageName,
      version: '1.0.0',
      orientation: 'portrait',
      icon: './assets/icon.png',
      userInterfaceStyle: bp.theme.mode,
      splash: {
        image: './assets/splash.png',
        backgroundColor: bp.theme.backgroundColor,
        resizeMode: 'contain',
      },
      ios: { supportsTablet: true },
      android: {
        adaptiveIcon: {
          foregroundImage: './assets/adaptive-icon.png',
          backgroundColor: bp.theme.primaryColor,
        },
      },
      web: { favicon: './assets/favicon.png' },
    },
  };
  await fs.writeJson(path.join(projectDir, 'app.json'), appJson, { spaces: 2 });

  // tsconfig.json
  const tsconfig = {
    extends: 'expo/tsconfig.base',
    compilerOptions: {
      strict: true,
      baseUrl: '.',
      paths: { '@/*': ['src/*'] },
    },
  };
  await fs.writeJson(path.join(projectDir, 'tsconfig.json'), tsconfig, { spaces: 2 });

  // babel.config.js
  await fs.writeFile(path.join(projectDir, 'babel.config.js'), `module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
  };
};
`);

  // src/navigation/types.ts
  const screenTypeEntries = bp.screens
    .map(s => `  ${s.route}: undefined;`)
    .join('\n');
    
  await fs.writeFile(path.join(projectDir, 'src/navigation/types.ts'), `export type RootStackParamList = {
  MainTabs: undefined;
${screenTypeEntries}
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
`);

  // src/theme/typography.ts
  await fs.writeFile(path.join(projectDir, 'src/theme/typography.ts'), `import { TextStyle } from 'react-native';

export const typography: Record<string, TextStyle> = {
  h1: { fontSize: 32, fontWeight: '800', letterSpacing: -0.5 },
  h2: { fontSize: 24, fontWeight: '700', letterSpacing: -0.3 },
  h3: { fontSize: 20, fontWeight: '600' },
  body: { fontSize: 16, fontWeight: '400', lineHeight: 24 },
  bodySmall: { fontSize: 14, fontWeight: '400', lineHeight: 20 },
  caption: { fontSize: 12, fontWeight: '400', lineHeight: 16 },
  button: { fontSize: 16, fontWeight: '600', letterSpacing: 0.5 },
};
`);

  // src/theme/index.ts
  await fs.writeFile(path.join(projectDir, 'src/theme/index.ts'), `export { colors } from './colors';
export { typography } from './typography';
`);

  // src/types/index.ts
  await fs.writeFile(path.join(projectDir, 'src/types/index.ts'), `export interface ListItem {
  id: string;
  title: string;
}
`);
}
