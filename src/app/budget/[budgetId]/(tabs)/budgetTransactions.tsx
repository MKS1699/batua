import { ScreenContainer, ScreenHeader } from '@/components';
import { AppText } from '@/components/ui';
import { useAppSelector } from '@/store/hooks';
import { getBudget } from '@/store/slice/budgetSlice';
import { useRouter } from 'expo-router';
import { View } from 'react-native';

const budgetTransactions = () => {
  const router = useRouter();
  const budget = useAppSelector(getBudget);

  return (
    <ScreenContainer style={{ padding: 0 }}>
      <ScreenHeader title={`${budget?.name}`} titleAlign="center" showBack={true} />
      <View style={{ padding: 10 }}>
        <AppText>budgetTransactions</AppText>
      </View>
    </ScreenContainer>
  );
};

export default budgetTransactions;
