import { colors } from '@/theme';
import { useRouter } from 'expo-router';
import { CaretLeftIcon } from 'phosphor-react-native';
import { ReactNode } from 'react';
import { Pressable, TextStyle, View } from 'react-native';
import { AppText } from './ui';

interface ScreenHeaderProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  showIcon?: boolean;
  iconPosition?: 'start' | 'end';
  icon?: ReactNode;
  iconAction?: () => void;
  titleAlign?: TextStyle['textAlign'];
}

const ScreenHeader = ({
  title,
  showBack = true,
  onBack,
  icon,
  iconAction,
  iconPosition = 'start',
  showIcon = false,
  titleAlign,
}: ScreenHeaderProps) => {
  const router = useRouter();
  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }

    if (router.canGoBack()) {
      router.back();
    }
  };

  return (
    <View
      style={{
        height: 48,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: colors.background,
        borderWidth: 2,
        borderColor: colors.borderStrong,
        borderLeftWidth: 0,
        borderRightWidth: 0,
        paddingHorizontal: 10,
      }}
    >
      {showBack && (
        <Pressable
          onPress={handleBack}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={{
            height: 48,
            justifyContent: 'center',
          }}
        >
          <CaretLeftIcon size={24} color={colors.textPrimary} weight="bold" />
        </Pressable>
      )}

      {showIcon &&
        iconPosition == 'start' &&
        icon &&
        (iconAction ? <Pressable onPress={iconAction}>{icon}</Pressable> : icon)}

      <AppText
        variant="screenHeading"
        style={{
          color: colors.textPrimary,
          textAlign: titleAlign ?? 'left',
          flex: 1,
        }}
        numberOfLines={1}
      >
        {title}
      </AppText>

      {showIcon &&
        iconPosition == 'end' &&
        icon &&
        (iconAction ? <Pressable onPress={iconAction}>{icon}</Pressable> : icon)}
    </View>
  );
};

export default ScreenHeader;
