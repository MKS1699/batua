import { TRANSACTION_SELECT } from '@/db/transactions';
import { colors } from '@/theme';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { BarChart, BarChartPropsType } from 'react-native-gifted-charts';
import { AppCard, AppText } from '../ui';
import { ChartColors } from './chartUtils';

interface ChartCompactProps {
  transactions: TRANSACTION_SELECT[];
}

function getBarData(transactions: TRANSACTION_SELECT[]): BarChartPropsType['data'] {
  const randomColor = () => ChartColors[Math.floor(Math.random() * ChartColors.length)];
  let prevColor: (typeof ChartColors)[number] | null = null;

  const data = transactions.map((t) => {
    const { amount, transactionDate } = t;
    let newColor = randomColor();

    while (newColor === prevColor && ChartColors.length > 1) {
      newColor = randomColor();
    }
    prevColor = newColor;

    return {
      label: new Date(transactionDate).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
      }),
      value: amount,
      frontColor: newColor,
      topLabelComponent: () => (
        <AppText style={{}} variant="metadataItalic">
          {amount}
        </AppText>
      ),
    };
  });
  return data;
}

const ChartCompact = ({ transactions }: ChartCompactProps) => {
  const transactionsMap = useMemo(() => {
    const map = new Map<TRANSACTION_SELECT['originalCurrency'], TRANSACTION_SELECT[]>();

    transactions.forEach((t) => {
      const existing = map.get(t.originalCurrency);

      if (existing) {
        existing.push(t);
      } else {
        map.set(t.originalCurrency, [t]);
      }
    });

    return map;
  }, [transactions]);

  const frequentlyUsedCurrencies = useMemo(() => {
    return Array.from(transactionsMap.entries())
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 3)
      .map(([currency]) => currency);
  }, [transactionsMap]);

  const [barDataKey, setBarDataKey] = useState<TRANSACTION_SELECT['originalCurrency'] | null>(null);

  const barData = useMemo(() => {
    if (!barDataKey) return [];

    return [...(transactionsMap.get(barDataKey) ?? [])]
      .sort((a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime())
      .slice(0, 5)
      .reverse();
  }, [transactionsMap, barDataKey]);

  useEffect(() => {
    if (frequentlyUsedCurrencies.length === 0) {
      setBarDataKey(null);
      return;
    }

    setBarDataKey((prev) =>
      prev && frequentlyUsedCurrencies.includes(prev) ? prev : frequentlyUsedCurrencies[0]
    );
  }, [frequentlyUsedCurrencies]);

  const chartData = useMemo(() => getBarData(barData), [barData]);

  return (
    <AppCard style={styles.card}>
      <View style={{ flex: 1 }}>
        {(chartData?.length ?? 0) > 0 && (
          <BarChart
            data={chartData}
            adjustToWidth
            hideRules
            initialSpacing={5}
            endSpacing={5}
            barBorderRadius={5}
            xAxisThickness={0}
            yAxisThickness={0}
            yAxisExtraHeight={30}
            hideYAxisText
          />
        )}
      </View>
      <View style={styles.freqCurr}>
        {frequentlyUsedCurrencies.map((k) => {
          const isSelected = barDataKey === k;

          return (
            <Pressable key={k} style={styles.buttonPressable} onPress={() => setBarDataKey(k)}>
              {isSelected && <View style={styles.buttonActive} />}
              <AppText variant={isSelected ? 'bodyBoldItalic' : 'bodyItalic'}>{k}</AppText>
            </Pressable>
          );
        })}
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  buttonPressable: { flexDirection: 'row', gap: 5, alignItems: 'center' },
  buttonActive: {
    width: 15,
    height: 15,
    borderRadius: 3,
    backgroundColor: colors.borderStrong,
  },
  card: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    flexDirection: 'column',
    gap: 10,
  },
  freqCurr: {
    height: 35,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-evenly',
  },
});

export default ChartCompact;
