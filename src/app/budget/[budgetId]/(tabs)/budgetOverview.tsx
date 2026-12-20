import { ScreenHeader } from '@/components';
import { BudgetSwapSheet } from '@/components/budget';
import ScreenContainer from '@/components/ScreenContainer';
import { AppText } from '@/components/ui';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getBudget, loadBudget, resetCurrentBudget } from '@/store/slice/budgetSlice';
import { getUserPreference } from '@/store/slice/userPreferenceSlice';
import { BottomSheetMethods } from '@expo/ui/community/bottom-sheet';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SwapIcon } from 'phosphor-react-native';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

//  ui ideas to follow for this screen overflow settings button or full new tab layout for this based on the user like the user taps on a budgetcard and he comes to this screen with its own tabs like setting for the budget, all transactions lists with ability to CRUD transaction(s) and UD the budget current one, and an overview of the budget screen with ability to do simple things for the budget like add transaction but mostly view budget by various methods including filters and whatnot imagine and go crazy

// meanwhile replace the display tab in main app navigation tab with may overall app settings including other whole app related for the user too including budgets not budget

const BudgetOverview = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { budgetId: routeBudgetId } = useLocalSearchParams<{ budgetId: string }>();
  const userPreference = useAppSelector(getUserPreference);
  const [budgetId, setBudgetId] = useState<string>('');

  // const [budget, setBudget] = useState<BUDGET_SELECT | null>(null);
  const budget = useAppSelector(getBudget);

  useEffect(() => {
    setBudgetId(routeBudgetId ?? userPreference?.defaultBudgetId);
  }, [routeBudgetId, userPreference?.defaultBudgetId]);

  useEffect(() => {
    if (!budgetId) return;

    dispatch(resetCurrentBudget());

    dispatch(loadBudget(budgetId))
      .unwrap()
      .catch((error) => {
        console.error('Failed to load budget:', error);
      });
  }, [budgetId, dispatch]);

  const budgetSwapSheetRef = useRef<BottomSheetMethods>(null);

  function handleBudgetId(id: string) {
    setBudgetId(id);
  }

  return (
    <ScreenContainer style={{ padding: 0 }}>
      <ScreenHeader
        title={`${budget?.name}`}
        titleAlign="center"
        showBack={true}
        onBack={() => router.dismissTo('/(tabs)/budget')}
        showIcon
        icon={<SwapIcon weight="regular" size={24} />}
        iconPosition="end"
        iconAction={() => {
          budgetSwapSheetRef.current?.snapToIndex(0);
        }}
      />
      <View
        style={{
          padding: 10,
        }}
      >
        <AppText>{budget?.name}</AppText>
      </View>
      <BudgetSwapSheet
        sheetRef={budgetSwapSheetRef}
        onClose={() => budgetSwapSheetRef.current?.close()}
        handleBudgetId={handleBudgetId}
        currentBudgetId={budgetId}
      />
    </ScreenContainer>
  );
};

export default BudgetOverview;
