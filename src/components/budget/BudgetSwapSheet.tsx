import { useAppSelector } from '@/store/hooks';
import { getBudgets } from '@/store/slice/budgetSlice';
import { colors } from '@/theme';
import { isoToLocaleDate } from '@/utils/utils';
import { CheckCircleIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppBottomSheet, AppCard, AppText } from '../ui';
import { AppBottomSheetProps } from '../ui/AppBottomSheet';
import AppSearchBar from '../ui/AppSearchBar';

interface BudgetSwapSheetProps {
  sheetRef: AppBottomSheetProps['sheetRef'];
  onClose: AppBottomSheetProps['onClose'];
  handleBudgetId: (id: string) => void;
  currentBudgetId: string;
}

const BudgetSwapSheet = ({
  sheetRef,
  onClose,
  handleBudgetId,
  currentBudgetId,
}: BudgetSwapSheetProps) => {
  const budgetsInfo = useAppSelector(getBudgets).map((budget) => {
    const { id, name, startDate, description } = budget;
    return { id, name, startDate, description };
  });

  const [budgetQuery, setBudgetQuery] = useState<string>('');
  const [currentIndex, setCurrentIndex] = useState<number>(-1);

  function handleBudgetQuery(query: string) {
    setBudgetQuery(query);
  }
  const filteredBudgets = budgetsInfo.filter((budget) =>
    budget.name.trim().toLowerCase().includes(budgetQuery.trim().toLowerCase())
  );

  useEffect(() => {
    if (budgetQuery.trim().length > 0 && currentIndex !== 1) {
      sheetRef.current?.snapToIndex(1);
    }
  }, [budgetQuery, sheetRef, currentIndex]);

  function handleBudgetSelection(id: string) {
    if (id !== currentBudgetId) {
      handleBudgetId(id);
    }

    setBudgetQuery('');
    sheetRef?.current?.close();
  }

  return (
    <AppBottomSheet
      onClose={onClose}
      sheetRef={sheetRef}
      snapPoints={['half', 'full']}
      onChange={setCurrentIndex}
      onDismiss={() => {
        handleBudgetQuery('');
        setCurrentIndex(-1);
      }}
    >
      <AppCard style={styles.cardContainer}>
        <AppSearchBar
          placeholder="Budget Name..."
          query={budgetQuery}
          queryHandler={handleBudgetQuery}
        />
        {/* filtered budgets */}
        {budgetsInfo?.length === 0 ? (
          <AppCard style={styles.budgetCard}>
            <AppText variant="screenHeading">No Budgets Created</AppText>
          </AppCard>
        ) : filteredBudgets.length > 0 ? (
          filteredBudgets.map((budget) => {
            return (
              <Pressable
                onPress={() => handleBudgetSelection(budget.id)}
                key={`${budget.id}-${budget.name}`}
                accessibilityRole="button"
              >
                <AppCard style={styles.budgetCard}>
                  <View>
                    <AppText variant="screenHeading">{budget.name}</AppText>
                    {budget.description && (
                      <AppText variant="metadataItalic">{budget.description}</AppText>
                    )}
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    {budget.id === currentBudgetId && <CheckCircleIcon size={24} weight="thin" />}
                    <AppText variant="metadataItalic">{isoToLocaleDate(budget.startDate)}</AppText>
                  </View>
                </AppCard>
              </Pressable>
            );
          })
        ) : (
          <AppCard style={styles.budgetCard}>
            <AppText variant="screenHeading">No Matching Budget</AppText>
          </AppCard>
        )}
      </AppCard>
    </AppBottomSheet>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    flex: 1,
    paddingTop: 0,
    gap: 10,
  },
  budgetCard: {
    backgroundColor: colors.accentLavender,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
});

export default BudgetSwapSheet;
