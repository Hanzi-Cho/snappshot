import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MBTIScreen } from '../screens/MBTIScreen';
import { colors } from '../theme/colors';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '600' },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="MBTI" component={MBTIScreen} />
    </Stack.Navigator>
  );
}
