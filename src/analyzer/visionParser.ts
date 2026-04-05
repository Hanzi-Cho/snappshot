// src/analyzer/visionParser.ts
// Gemini Vision API를 사용하여 이미지를 분석하고 AppBlueprint를 생성하는 모듈

import { GoogleGenerativeAI } from '@google/generative-ai';
import * as fs from 'fs-extra';
import * as dotenv from 'dotenv';
import type { AppBlueprint, ScreenDef } from '../types/index.js';

dotenv.config();

// 사용자가 API 키를 설정해야 하는 부분입니다.
// .env 파일의 GEMINI_API_KEY 값을 읽어옵니다.
const API_KEY = process.env.GEMINI_API_KEY || 'YOUR_DUMMY_API_KEY';

/**
 * 이미지 파일을 분석하여 AppBlueprint를 생성합니다.
 * @param imagePath 이미지 파일 경로
 * @param prompt 사용자의 추가 텍스트 프롬프트 (선택 사항)
 */
export async function analyzeImage(imagePath: string, prompt: string = ''): Promise<AppBlueprint> {
  console.log(`🖼️ 이미지 분석 시작: ${imagePath}`);

  if (API_KEY === 'YOUR_DUMMY_API_KEY') {
    console.warn('⚠️ GEMINI_API_KEY가 설정되지 않았습니다. .env 파일에 키를 입력해주세요.');
    return getDummyBlueprint(prompt);
  }

  try {
    const genAI = new GoogleGenerativeAI(API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const imageBuffer = await fs.readFile(imagePath);
    const imageData = {
      inlineData: {
        data: imageBuffer.toString('base64'),
        mimeType: 'image/png', // 이미지 타입에 맞게 수정 가능
      },
    };

    const systemPrompt = `
      너는 UI 엔지니어 AI다. 제공된 이미지(앱 스크린샷 또는 와이어프레임)를 분석하여 React Native로 구현하기 위한 JSON 구조(AppBlueprint)를 작성하라.
      출력은 반드시 순수 JSON 형태여야 하며, 다음 인터페이스를 준수해야 한다:
      interface AppBlueprint {
        appName: string;
        packageName: string;
        description: string;
        screens: ScreenDef[];
        navigation: 'stack' | 'tab' | 'mixed' | 'drawer';
        features: string[];
        theme: {
          primaryColor: string;
          backgroundColor: string;
          textColor: string;
          accentColor: string;
          mode: 'light' | 'dark';
        };
      }
      interface ScreenDef {
        name: string;
        route: string;
        type: 'stack' | 'tab';
        components: string[]; // ['header', 'list', 'card', 'input', 'button', 'avatar', 'stats', 'searchbar'] 중 선택
        description: string;
      }
      한글 프롬프트: ${prompt}
    `;

    const result = await model.generateContent([systemPrompt, imageData]);
    const response = await result.response;
    const text = response.text();

    // JSON 추출 (마크다운 가드 제거)
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonStr) as AppBlueprint;

  } catch (error) {
    console.error('❌ Vision API 호출 중 오류 발생:', error);
    return getDummyBlueprint(prompt);
  }
}

/**
 * API 호출 실패 또는 키 미설정 시 반환할 더미 데이터
 */
function getDummyBlueprint(prompt: string): AppBlueprint {
  return {
    appName: 'VisionApp',
    packageName: 'visionapp',
    description: `이미지 분석 결과 (Dummy): ${prompt}`,
    screens: [
      { name: 'MainScreen', route: 'Main', type: 'tab', components: ['header', 'list', 'button'], description: '이미지에서 추출된 메인 화면' },
      { name: 'DetailScreen', route: 'Detail', type: 'stack', components: ['header', 'card', 'input'], description: '이미지에서 추출된 상세 화면' },
    ],
    navigation: 'mixed',
    features: ['api'],
    theme: {
      primaryColor: '#6366F1',
      backgroundColor: '#0F172A',
      textColor: '#F8FAFC',
      accentColor: '#22D3EE',
      mode: 'dark',
    },
  };
}
