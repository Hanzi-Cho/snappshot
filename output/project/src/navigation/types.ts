export type RootStackParamList = {
  MainTabs: undefined;
  MBTI: undefined;
  Matching: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
