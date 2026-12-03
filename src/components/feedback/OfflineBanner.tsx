import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useTheme } from '../../theme';
import { AppText } from '../common/AppText';

export interface OfflineBannerProps {
  visible?: boolean;
  message?: string;
  style?: ViewStyle;
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({
  visible = true,
  message = "Offline mode — showing saved data",
  style,
}) => {
  const { colors, radii } = useTheme();

  if (!visible) return null;

  return (
    <View
      accessible={true}
      accessibilityRole="alert"
      accessibilityLabel={message}
      style={[
        styles.banner,
        {
          backgroundColor: colors.warning + '18',
          borderColor: colors.warning + '40',
          borderRadius: radii.chip,
        },
        style,
      ]}>
      <Feather name="wifi-off" size={14} color={colors.warning} style={styles.icon} />
      <AppText
        variant="caption"
        style={[styles.text, { color: colors.warning }]}>
        {message}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    paddingVertical: 7,
    paddingHorizontal: 16,
    marginTop: 8,
    marginHorizontal: 20,
    borderWidth: 1,
  },
  icon: {
    marginRight: 8,
  },
  text: {
    fontWeight: '600',
  },
});
