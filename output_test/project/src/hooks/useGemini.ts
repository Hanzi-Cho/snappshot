import { useState } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';

// .env 또는 프로세스 환경 변수에서 키를 읽어옵니다. (Expo 환경 설정)
// 사용자는 이 앱 렌더링 후 루트에 .env 파일을 만들고 EXPO_PUBLIC_GEMINI_API_KEY를 설정해야 합니다.
const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || '';

export function useGemini(systemInstruction?: string) {
  const [data, setData] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateResponse = async (prompt: string) => {
    if (!API_KEY) {
      setError('Gemini API 키가 설정되지 않았습니다. .env 파일에 EXPO_PUBLIC_GEMINI_API_KEY를 추가해주세요.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const genAI = new GoogleGenerativeAI(API_KEY);
      // systemInstruction을 지원하는 gemini-1.5-flash 모델 사용
      const model = genAI.getGenerativeModel({
        model: 'gemini-1.5-flash',
        systemInstruction: systemInstruction,
      });

      const result = await model.generateContent(prompt);
      const text = result.response.text();
      setData(text);
    } catch (err: any) {
      console.error(err);
      setError(err.message || '데이터 생성 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, generateResponse };
}
