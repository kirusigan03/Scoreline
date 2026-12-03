import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { createBottomTabNavigator, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import Feather from 'react-native-vector-icons/Feather';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MainTabParamList } from './types';
import { HomeNavigator } from './HomeNavigator';
import { FavouritesNavigator } from './FavouritesNavigator';
import { ProfileScreen } from '../features/settings/screens/ProfileScreen';
import { AppText } from '../components/common/AppText';
import { useTheme } from '../theme';

const Tab = createBottomTabNavigator<MainTabParamList>();

const TAB_ICONS: Record<string, string> = {
  HomeTab: 'compass',
  FavouritesTab: 'heart',
  ProfileTab: 'user',
};

const TAB_LABELS: Record<string, string> = {
  HomeTab: 'Discover',
  FavouritesTab: 'Saved',
  ProfileTab: 'Profile',
};

export const FLOATING_TAB_BAR_HEIGHT = 68;

const FloatingCapsuleTabBar: React.FC<BottomTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  const { colors, radii, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, 10) + 6;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrapper, { bottom: bottomOffset }]}>
      <View
        style={[
          styles.capsule,
          {
            backgroundColor: colors.glassPill,
            borderColor: isDark ? colors.glassHighlight : colors.border,
            borderRadius: radii.nav,
          },
        ]}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;
          const iconName = TAB_ICONS[route.name] || 'circle';
          const label = TAB_LABELS[route.name] || options.title || route.name;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          const activeColor = isDark ? colors.primaryTextOnAccent : colors.primaryTextOnAccent;
          const inactiveColor = colors.textSecondary;

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel || label}
              onPress={onPress}
              onLongPress={onLongPress}
              activeOpacity={0.8}
              style={[
                styles.tabItem,
                isFocused && {
                  backgroundColor: colors.primary,
                },
              ]}>
              <Feather
                name={iconName}
                size={19}
                color={isFocused ? activeColor : inactiveColor}
              />
              <AppText
                variant="caption"
                numberOfLines={1}
                style={[
                  styles.tabLabel,
                  {
                    color: isFocused ? activeColor : inactiveColor,
                    fontWeight: isFocused ? '700' : '500',
                  },
                ]}>
                {label}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const renderFloatingTabBar = (props: BottomTabBarProps) => (
  <FloatingCapsuleTabBar {...props} />
);

export const MainTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      tabBar={renderFloatingTabBar}
      screenOptions={{
        headerShown: false,
      }}>
      <Tab.Screen
        name="HomeTab"
        component={HomeNavigator}
        options={{ tabBarLabel: 'Discover' }}
      />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesNavigator}
        options={{ tabBarLabel: 'Saved' }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ tabBarLabel: 'Profile' }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  capsule: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 68,
    width: '100%',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderWidth: 1,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
  },
  tabItem: {
    flex: 1,
    height: 54,
    borderRadius: 27,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
  },
  tabLabel: {
    fontSize: 12,
  },
});
