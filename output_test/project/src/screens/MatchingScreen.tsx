import React, { useState } from 'react';
import { useGemini } from '../hooks/useGemini';

import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Alert,
  
  
  
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';


export function MatchingScreen() {
  const [inputValue, setInputValue] = useState('');
  const { data: result, loading, error, generateResponse } = useGemini("너는 전문적인 심리 및 커플 상담사야. 사용자가 입력한 두 사람의 정보(MBTI 등)를 바탕으로, [성격 차이], [잘 맞는 부분], [관계 발전을 위한 조언] 이렇게 3가지 파트로 나누어 마크다운이나 간단한 텍스트로 궁합 리포트를 작성해줘. 출력은 반드시 리포트 내용만 간결하게 생성해야 해.");

  const handleConfirm = () => {
    if (!inputValue && false) {
      Alert.alert('알림', '내용을 입력해주세요.');
      return;
    }
    generateResponse(inputValue);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>


      {/* 프로필 영역 */}
      <View style={styles.profileSection}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>👤</Text>
        </View>
        <Text style={styles.profileName}>사용자</Text>
      </View>

      {/* 통계 영역 */}
      <View style={styles.statsRow}>
        {[{ label: '게시물', value: '42' }, { label: '팔로워', value: '1.2K' }, { label: '팔로잉', value: '384' }].map((stat, index) => (
          <View key={index} style={styles.statItem}>
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>




      {error && (
        <View style={[styles.resultCard, { borderColor: 'red' }]}>
          <Text style={[styles.resultText, { color: 'red' }]}>오류 발생</Text>
          <Text style={styles.resultSubText}>{error}</Text>
        </View>
      )}

      {/* 결과 표시 카드 (Phase 3 추가) */}
      {result && (
        <View style={styles.resultCard}>
          <Text style={styles.resultText}>{result}</Text>
          <Text style={styles.resultSubText}>‘{inputValue}’ (으)로 분석된 결과 리포트입니다.</Text>
        </View>
      )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  resultCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: colors.primary,
    // 그림자 효과 (iOS)
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    // 그림자 효과 (Android)
    elevation: 5,
  },
  resultText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 8,
  },
  resultSubText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  header: {
    padding: 20,
    paddingTop: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.text,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  searchInput: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: colors.text,
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 36,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
    marginHorizontal: 20,
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },
  listContent: {
    padding: 20,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  inputContainer: {
    padding: 20,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 20,
    marginVertical: 12,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
