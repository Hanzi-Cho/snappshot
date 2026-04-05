// src/ref/refManager.ts
// 참조 프로젝트(REF) 관리 및 복제 모듈

import * as fs from 'fs-extra';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * gstack 및 antigravity-skills의 핵심 파일을 출력 디렉토리에 복사합니다.
 */
export async function setupReferenceProjects(outputDir: string): Promise<void> {
  const refOutputDir = path.join(outputDir, 'reference-projects');
  const templateRefDir = path.resolve(__dirname, '../../templates/ref');

  try {
    // 1. 출력 디렉토리 생성
    await fs.ensureDir(refOutputDir);

    // 2. 내장된 템플릿 참조 파일 복사
    if (await fs.pathExists(templateRefDir)) {
      await fs.copy(templateRefDir, refOutputDir);
    }

    // 3. (옵션) 나중에 실제 git clone 로직을 여기에 통합 가능
    // 예: await cloneRepo('https://github.com/garrytan/gstack', path.join(refOutputDir, 'gstack'));

  } catch (error) {
    console.error('❌ 참조 프로젝트 설정 중 오류 발생:', error);
    throw error;
  }
}

/**
 * 특정 기능에 맞는 참조 프로젝트 파일 경로를 반환합니다.
 */
export function getRefPath(feature: string): string {
  const mapping: Record<string, string> = {
    'auth': 'gstack/CEO.md', // 예시
    'api': 'antigravity-skills/RNExpert.md',
    'ui': 'antigravity-skills/RNExpert.md',
  };

  return mapping[feature] || 'gstack/CEO.md';
}
