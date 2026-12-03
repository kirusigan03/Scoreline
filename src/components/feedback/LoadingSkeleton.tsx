import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../theme';

export interface SkeletonBoxProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export const SkeletonBox: React.FC<SkeletonBoxProps> = ({
  width = '100%',
  height = 20,
  borderRadius = 10,
  style,
}) => {
  const { colors } = useTheme();
  const opacityAnim = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacityAnim, {
          toValue: 0.75,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0.35,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();

    return () => pulse.stop();
  }, [opacityAnim]);

  return (
    <Animated.View
      style={[
        styles.box,
        {
          width: width as any,
          height,
          borderRadius,
          backgroundColor: colors.skeletonBackground,
          opacity: opacityAnim,
        },
        style,
      ]}
    />
  );
};

export const TeamCardSkeleton: React.FC<{ style?: ViewStyle }> = ({ style }) => {
  const { colors, radii } = useTheme();

  return (
    <View
      style={[
        styles.teamCard,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: radii.card,
        },
        style,
      ]}>
      <SkeletonBox width={52} height={52} borderRadius={26} />
      <View style={styles.teamCardDetails}>
        <SkeletonBox width="58%" height={16} borderRadius={8} style={styles.spacingBottom} />
        <SkeletonBox width="38%" height={13} borderRadius={6} />
      </View>
      <SkeletonBox width={44} height={44} borderRadius={22} />
    </View>
  );
};

export const LoadingSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => {
  return (
    <View style={styles.list}>
      {Array.from({ length: count }).map((_, index) => (
        <TeamCardSkeleton key={`skeleton-${index}`} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  box: {
    overflow: 'hidden',
  },
  list: {
    paddingTop: 8,
  },
  teamCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderWidth: 1,
    marginBottom: 12,
    minHeight: 80,
  },
  teamCardDetails: {
    flex: 1,
    marginLeft: 14,
    marginRight: 12,
  },
  spacingBottom: {
    marginBottom: 8,
  },
});
