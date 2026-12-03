import React, { useEffect, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  Animated,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useTheme, useThemeController } from '../../theme';
import { AppText } from './AppText';

export interface ThemeToggleProps {
  style?: ViewStyle;
}

const OPTION_WIDTH = 76;

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ style }) => {
  const { colors, isDark, radii } = useTheme();
  const { setThemeMode } = useThemeController();
  const translateX = useRef(new Animated.Value(isDark ? OPTION_WIDTH : 0)).current;

  useEffect(() => {
    Animated.timing(translateX, {
      toValue: isDark ? OPTION_WIDTH : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [isDark, translateX]);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          borderColor: colors.border,
          borderRadius: radii.full,
        },
        style,
      ]}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.slider,
          {
            backgroundColor: colors.primary,
            transform: [{ translateX }],
          },
        ]}
      />
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => setThemeMode('light')}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel="Switch to Light Theme"
        accessibilityState={{ selected: !isDark }}
        style={styles.option}>
        <Feather
          name="sun"
          size={15}
          color={!isDark ? colors.primaryTextOnAccent : colors.textSecondary}
          style={styles.icon}
        />
        <AppText
          variant="caption"
          style={{
            color: !isDark ? colors.primaryTextOnAccent : colors.textSecondary,
            fontWeight: !isDark ? '700' : '500',
          }}>
          Light
        </AppText>
      </TouchableOpacity>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => setThemeMode('dark')}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel="Switch to Dark Theme"
        accessibilityState={{ selected: isDark }}
        style={styles.option}>
        <Feather
          name="moon"
          size={15}
          color={isDark ? colors.primaryTextOnAccent : colors.textSecondary}
          style={styles.icon}
        />
        <AppText
          variant="caption"
          style={{
            color: isDark ? colors.primaryTextOnAccent : colors.textSecondary,
            fontWeight: isDark ? '700' : '500',
          }}>
          Dark
        </AppText>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 4,
    borderWidth: 1,
    alignItems: 'center',
    position: 'relative',
  },
  slider: {
    position: 'absolute',
    left: 4,
    top: 4,
    bottom: 4,
    width: OPTION_WIDTH,
    borderRadius: 9999,
  },
  option: {
    width: OPTION_WIDTH,
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  icon: {
    marginRight: 5,
  },
});
