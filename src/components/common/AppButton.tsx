import React, { useRef } from 'react';
import {
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  View,
  ViewStyle,
  TextStyle,
  TouchableOpacityProps,
  Animated,
} from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';

export interface AppButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
  size?: 'normal' | 'small';
}

export const AppButton: React.FC<AppButtonProps> = ({
  title,
  variant = 'primary',
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  style,
  textStyle,
  size = 'normal',
  onPressIn,
  onPressOut,
  ...props
}) => {
  const { colors, radii, spacing } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const isSmall = size === 'small';
  const minHeight = isSmall ? 48 : 55;
  const paddingHorizontal = isSmall ? spacing.lg : spacing.xl;

  let backgroundColor: string = colors.primary;
  let textColor: string = colors.primaryTextOnAccent;
  let borderColor: string | undefined;

  switch (variant) {
    case 'primary':
      backgroundColor = colors.primary;
      textColor = colors.primaryTextOnAccent;
      break;
    case 'secondary':
      backgroundColor = colors.surface;
      textColor = colors.textPrimary;
      borderColor = colors.border;
      break;
    case 'outline':
      backgroundColor = colors.accentSurface;
      textColor = colors.primary;
      borderColor = colors.border;
      break;
    case 'ghost':
      backgroundColor = 'transparent';
      textColor = colors.textPrimary;
      break;
    case 'danger':
      backgroundColor = colors.error;
      textColor = '#FFFFFF';
      break;
  }

  const isDisabled = disabled || loading;

  const handlePressIn = (e: any) => {
    Animated.timing(scaleAnim, {
      toValue: 0.975,
      duration: 150,
      useNativeDriver: true,
    }).start();
    onPressIn?.(e);
  };

  const handlePressOut = (e: any) => {
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 180,
      useNativeDriver: true,
    }).start();
    onPressOut?.(e);
  };

  return (
    <Animated.View style={[{ transform: [{ scale: scaleAnim }] }, style]}>
      <TouchableOpacity
        activeOpacity={0.86}
        disabled={isDisabled}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        style={[
          styles.button,
          {
            minHeight,
            paddingHorizontal,
            backgroundColor,
            borderRadius: radii.button,
            borderColor,
            borderWidth: borderColor ? 1 : 0,
            opacity: isDisabled ? 0.52 : 1,
          },
        ]}
        {...props}>
        {loading ? (
          <ActivityIndicator size="small" color={textColor} />
        ) : (
          <View style={styles.content}>
            {leftIcon ? <View style={styles.leftIconContainer}>{leftIcon}</View> : null}
            <AppText
              variant={isSmall ? 'bodyBold' : 'button'}
              style={[{ color: textColor }, textStyle]}>
              {title}
            </AppText>
            {rightIcon ? <View style={styles.rightIconContainer}>{rightIcon}</View> : null}
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 88,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leftIconContainer: {
    marginRight: 8,
  },
  rightIconContainer: {
    marginLeft: 8,
  },
});
