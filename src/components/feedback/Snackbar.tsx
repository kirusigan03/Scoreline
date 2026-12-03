import React, { useEffect, useRef, useCallback } from 'react';
import { Animated, StyleSheet, ViewStyle, TouchableOpacity } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useTheme } from '../../theme';
import { AppText } from '../common/AppText';

export type SnackbarType = 'success' | 'error' | 'info' | 'warning';

export interface SnackbarProps {
  visible: boolean;
  message: string;
  type?: SnackbarType;
  onDismiss: () => void;
  duration?: number;
  style?: ViewStyle;
}

export const Snackbar: React.FC<SnackbarProps> = ({
  visible,
  message,
  type = 'info',
  onDismiss,
  duration = 3000,
  style,
}) => {
  const { colors, radii, isDark } = useTheme();
  const translateY = useRef(new Animated.Value(-84)).current;

  const hide = useCallback(() => {
    Animated.timing(translateY, {
      toValue: -84,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      onDismiss();
    });
  }, [translateY, onDismiss]);

  useEffect(() => {
    if (visible) {
      Animated.timing(translateY, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }).start();

      const timer = setTimeout(() => {
        hide();
      }, duration);

      return () => clearTimeout(timer);
    } else {
      translateY.setValue(-84);
    }
  }, [visible, duration, hide, translateY]);

  let iconName = 'info';
  let accentColor = colors.primary;

  switch (type) {
    case 'success':
      iconName = 'check-circle';
      accentColor = colors.success;
      break;
    case 'error':
      iconName = 'alert-triangle';
      accentColor = colors.error;
      break;
    case 'warning':
      iconName = 'alert-circle';
      accentColor = colors.warning;
      break;
    case 'info':
      iconName = 'info';
      accentColor = colors.primary;
      break;
  }

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: colors.glassPill,
          borderColor: isDark ? colors.glassHighlight : colors.border,
          borderRadius: radii.modal,
          transform: [{ translateY }],
        },
        style,
      ]}>
      <Feather name={iconName} size={19} color={accentColor} style={styles.icon} />
      <AppText variant="bodySmall" style={styles.text} numberOfLines={2}>
        {message}
      </AppText>
      <TouchableOpacity
        onPress={hide}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        style={styles.closeBtn}>
        <Feather name="x" size={16} color={colors.textSecondary} />
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 48,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    zIndex: 9999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 6,
  },
  icon: {
    marginRight: 12,
  },
  text: {
    flex: 1,
    fontWeight: '600',
  },
  closeBtn: {
    marginLeft: 8,
    padding: 4,
  },
});
