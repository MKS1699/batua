import type { BUDGET_SELECT } from '@/db/budgets';
import { getTransactionsByBudgetId, TRANSACTION_SELECT } from '@/db/transactions';
import { colors } from '@/theme';
import { ArrowsOutSimpleIcon, PlusCircleIcon, StarIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppButton, AppCard } from '../ui';
import BudgetCardHeader from './BudgetCardHeader';
import BudgetCompactSummary from './BudgetCompactSummary';
import BudgetExpenseDisplay from './BudgetExpenseDisplay';
import BudgetLimitSummary from './BudgetLimitSummary';

export type BudgetCardProps = {
  budgetId: string;
  budget: BUDGET_SELECT;
  expense: number;
  onAddTransaction: (budgetId: BUDGET_SELECT['id']) => void;
  onPress?: (budgetId: BUDGET_SELECT['id']) => void;
  isDefault: boolean;
};

const BudgetCard = ({
  budgetId,
  budget,
  expense,
  onAddTransaction,
  onPress,
  isDefault,
}: BudgetCardProps) => {
  const [latestTransactions, setLatestTransactions] = useState<TRANSACTION_SELECT[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function loadTransactions() {
      try {
        const transactions = await getTransactionsByBudgetId(budgetId, 2);

        if (!cancelled) {
          setLatestTransactions(transactions);
        }
      } catch (error) {
        console.log('Failed to load budget transactions: ', error);
      }
    }
    void loadTransactions();

    return () => {
      cancelled = true;
    };
  }, [budgetId]);

  return (
    <Pressable onPress={() => onPress?.(budgetId)}>
      <AppCard style={styles.container}>
        <View style={styles.header}>
          <View style={styles.budgetInfo}>
            <BudgetCardHeader name={budget.name} description={budget.description} />
          </View>
          {isDefault && (
            <View style={styles.defaultIcon}>
              <StarIcon size={18} color={colors.accentYellow} weight="fill" />
            </View>
          )}
          <View style={styles.expandIconWrapper}>
            <ArrowsOutSimpleIcon size={18} color={colors.textSecondary} weight="regular" />
          </View>
        </View>

        {/* Budget with a spending limit */}
        {budget.limitAmount != null && (
          <BudgetLimitSummary
            limitAmount={Number(budget.limitAmount)}
            expense={expense}
            currency={budget.currency}
          />
        )}

        {/* Budget without a spending limit */}
        {!budget.limitAmount && (
          <BudgetCompactSummary expense={expense} currency={budget.currency} />
        )}

        {/* latest 2 budget transactions if any  */}
        <BudgetExpenseDisplay style={{ marginBottom: 10 }} transactions={latestTransactions} />

        {/* Add transaction action */}
        <AppButton
          label="Add Transaction"
          icon={<PlusCircleIcon />}
          onPress={() => onAddTransaction(budgetId)}
        />
      </AppCard>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.accentLavender,
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 15,
  },
  budgetInfo: {
    flex: 1,
  },
  expandIconWrapper: {
    marginTop: -10,
    marginRight: -10,
  },
  defaultIcon: {
    backgroundColor: colors.accentPink,
    width: 38,
    height: 28,
    padding: 4,
    marginTop: -17,
    marginRight: -10,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    borderColor: colors.borderStrong,
    borderTopWidth: 0,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
export default BudgetCard;
