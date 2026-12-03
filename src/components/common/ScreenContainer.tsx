import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  StyleSheet,
  StatusBar,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';

export type ScrollViewRef = React.ComponentRef<typeof ScrollView>;

export interface ScreenContainerProps {
  children: React.ReactNode;
  scrollable?: boolean;
  contentContainerStyle?: ViewStyle;
  style?: ViewStyle;
  withTopInset?: boolean;
  withBottomInset?: boolean;
  refreshControl?: React.ReactElement;
  keyboardAvoiding?: boolean;
  scrollRef?: React.RefObject<ScrollViewRef | null>;
}

export const ScreenContainer: React.FC<ScreenContainerProps> = ({
  children,
  scrollable = false,
  contentContainerStyle,
  style,
  withTopInset = true,
  withBottomInset = false,
  refreshControl,
  keyboardAvoiding = false,
  scrollRef,
}) => {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const [androidKeyboardHeight, setAndroidKeyboardHeight] = useState(0);

  useEffect(() => {
    if (Platform.OS === 'android') {
      (StatusBar as any).setBackgroundColor?.(colors.background, true);
    }
    StatusBar.setBarStyle(isDark ? 'light-content' : 'dark-content', true);
  }, [colors.background, isDark]);

  useEffect(() => {
    if (!keyboardAvoiding || Platform.OS !== 'android') {
      return;
    }
    const showSub = Keyboard.addListener('keyboardDidShow', (event) => {
      setAndroidKeyboardHeight(event.endCoordinates?.height || 0);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setAndroidKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [keyboardAvoiding]);

  const containerPadding = {
    paddingTop: withTopInset ? insets.top : 0,
    paddingBottom: withBottomInset ? insets.bottom : 0,
  };

  const extraScrollBottom =
    keyboardAvoiding && Platform.OS === 'android' && androidKeyboardHeight > 0
      ? androidKeyboardHeight + 24
      : 0;

  const content = scrollable ? (
    <ScrollView
      ref={scrollRef}
      contentContainerStyle={[
        styles.scrollContent,
        contentContainerStyle,
        extraScrollBottom > 0 ? { paddingBottom: extraScrollBottom } : null,
      ]}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
      showsVerticalScrollIndicator={false}
      refreshControl={refreshControl}>
      {children}
    </ScrollView>
  ) : (
    <View
      style={[
        styles.fixedContent,
        contentContainerStyle,
        extraScrollBottom > 0 ? { paddingBottom: extraScrollBottom } : null,
      ]}>
      {children}
    </View>
  );

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background },
        containerPadding,
        style,
      ]}>
      {keyboardAvoiding ? (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
          style={styles.keyboardView}>
          {content}
        </KeyboardAvoidingView>
      ) : (
        content
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  fixedContent: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
