import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useTheme } from '../../theme';
import { AppText } from '../common/AppText';
import { AppButton } from '../common/AppButton';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  icon?: string;
  style?: ViewStyle;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  message = 'Unable to load sports data right now. Please try again.',
  onRetry,
  icon = 'alert-circle',
  style,
}) => {
  const { colors } = useTheme();

  return (
    <View
      accessible={true}
      accessibilityRole="alert"
      style={[styles.container, style]}>
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: colors.error + '14' },
        ]}>
        <Feather name={icon} size={28} color={colors.error} />
      </View>
      <AppText variant="sectionTitle" center style={styles.title}>
        {title}
      </AppText>
      <AppText variant="body" secondary center style={styles.message}>
        {message}
      </AppText>
      {onRetry ? (
        <AppButton
          title="Try Again"
          variant="primary"
          onPress={onRetry}
          leftIcon={<Feather name="refresh-cw" size={16} color={colors.primaryTextOnAccent} />}
          style={styles.retryButton}
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
    paddingHorizontal: 20,
    width: '100%',
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  title: {
    marginBottom: 8,
  },
  message: {
    marginBottom: 24,
    maxWidth: 300,
  },
  retryButton: {
    minWidth: 168,
  },
});
