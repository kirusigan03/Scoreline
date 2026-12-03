import React, { useRef } from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle, Animated } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useTheme } from '../../theme';

export interface FavouriteButtonProps {
  isFavourite: boolean;
  onToggle: () => void;
  size?: number;
  style?: ViewStyle;
}

export const FavouriteButton: React.FC<FavouriteButtonProps> = ({
  isFavourite,
  onToggle,
  size = 19,
  style,
}) => {
  const { colors, isDark } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const heartColor = isFavourite ? colors.error : colors.textSecondary;

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.18,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 120,
        useNativeDriver: true,
      }),
    ]).start();
    onToggle();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        activeOpacity={0.75}
        onPress={handlePress}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
        accessibilityState={{ selected: isFavourite }}
        style={[
          styles.button,
          {
            backgroundColor: isFavourite
              ? colors.error + '18'
              : colors.glassSurface,
            borderColor: isFavourite
              ? colors.error + '38'
              : isDark
              ? colors.glassHighlight
              : colors.border,
          },
          style,
        ]}>
        <Feather name="heart" size={size} color={heartColor} />
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
