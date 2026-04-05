#!/usr/bin/env node
// src/cli.ts
// Snappshot CLI 진입점

import { Command } from 'commander';
import { parsePrompt } from './analyzer/promptParser.js';
import { analyzeImage } from './analyzer/visionParser.js';
import { scaffoldProject } from './scaffolder/engine.js';
import { setupReferenceProjects } from './ref/refManager.js';
import { generateWorkflow } from './orchestrator/workflowGen.js';
import * as path from 'path';
import * as fs from 'fs';

const VERSION = '0.1.0';

const program = new Command();

program
  .name('snappshot')
  .description('🚀 프롬프트 하나로 빌드 가능한 React Native 앱 보일러플레이트를 생성합니다')
  .version(VERSION);

program
  .command('create')
  .description('프롬프트나 이미지를 기반으로 새 React Native 프로젝트를 생성합니다')
  .argument('[prompt]', '앱 설명 프롬프트 (예: "소셜 미디어 앱 - 피드, 프로필, 채팅")')
  .option('-o, --output <dir>', '출력 디렉토리', './output')
  .option('-i, --image <path>', '분석할 UI 스크린샷 이미지 경로')
  .option('-v, --verbose', '상세 로그 출력', false)
  .action(async (prompt: string | undefined, options: { output: string; verbose: boolean; image?: string }) => {
    const startTime = Date.now();

    console.log('');
    console.log('╔══════════════════════════════════════════╗');
    console.log('║        🚀 Snappshot v' + VERSION + '               ║');
    console.log('║   React Native Boilerplate Generator     ║');
    console.log('╚══════════════════════════════════════════╝');
    console.log('');

    // Step 1: 분석 (이미지 또는 텍스트)
    let blueprint;
    if (options.image) {
      console.log('📝 [1/4] 이미지 및 프롬프트 분석 중...');
      blueprint = await analyzeImage(options.image, prompt || '');
    } else {
      if (!prompt) {
        console.error('❌ 오류: 프롬프트 또는 이미지 경로 중 하나는 필수입니다.');
        process.exit(1);
      }
      console.log('📝 [1/4] 프롬프트 분석 중...');
      blueprint = parsePrompt(prompt);
    }

    if (options.verbose) {
      console.log('');
      console.log('  앱 이름:', blueprint.appName);
      console.log('  패키지:', blueprint.packageName);
      console.log('  화면:', blueprint.screens.map(s => s.name).join(', '));
      console.log('  네비게이션:', blueprint.navigation);
      console.log('  기능:', blueprint.features.length > 0 ? blueprint.features.join(', ') : '기본');
      console.log('');
    }

    console.log(`  ✅ ${blueprint.screens.length}개 화면, ${blueprint.navigation} 네비게이션 감지`);
    console.log('');

    // Step 2: 프로젝트 스캐폴딩
    console.log('🏗️  [2/3] React Native 프로젝트 생성 중...');
    const outputDir = path.resolve(options.output);
    
    // 기존 출력 디렉토리 정리
    if (fs.existsSync(outputDir)) {
      fs.rmSync(outputDir, { recursive: true, force: true });
    }
    fs.mkdirSync(outputDir, { recursive: true });

    await scaffoldProject(blueprint, outputDir);
    console.log('  ✅ 프로젝트 구조 생성 완료');
    console.log('');

    // Step 3: 참조 프로젝트 설정 (Phase 2 추가)
    console.log('📦 [3/4] 참조 프로젝트(REF) 설정 중...');
    await setupReferenceProjects(outputDir);
    console.log('  ✅ gstack 및 antigravity-skills 연동 완료');
    console.log('');

    // Step 4: 워크플로우 생성
    console.log('📋 [4/4] WORKFLOW.md 생성 중...');
    generateWorkflow(blueprint, outputDir);
    console.log('  ✅ 인간 개발자 + AI 에이전트용 워크플로우 생성 완료');
    console.log('');

    // 완료
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log('═══════════════════════════════════════════');
    console.log(`✨ 완료! (${elapsed}초)`);
    console.log('');
    console.log('📁 생성된 파일:');
    console.log(`   ${outputDir}/project/     ← 빌드 가능한 RN 프로젝트`);
    console.log(`   ${outputDir}/WORKFLOW.md  ← 구현 가이드`);
    console.log('');
    console.log('🚀 시작하기:');
    console.log(`   cd ${options.output}/project`);
    console.log('   npm install');
    console.log('   npx expo start');
    console.log('');

    // 화면 목록 출력
    console.log('📱 생성된 화면:');
    for (const screen of blueprint.screens) {
      const icon = screen.type === 'tab' ? '📑' : '📄';
      console.log(`   ${icon} ${screen.name} (${screen.type}) — ${screen.description}`);
    }
    console.log('');
  });

program
  .command('analyze')
  .description('프롬프트를 분석하여 블루프린트를 출력합니다 (프로젝트 생성 없음)')
  .argument('<prompt>', '앱 설명 프롬프트')
  .action((prompt: string) => {
    const blueprint = parsePrompt(prompt);
    console.log(JSON.stringify(blueprint, null, 2));
  });

program.parse();
