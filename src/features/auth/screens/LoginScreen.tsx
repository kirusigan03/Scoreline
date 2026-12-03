import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Feather from 'react-native-vector-icons/Feather';
import { useTheme } from '../../../theme';
import {
  AppText,
  AppButton,
  AppTextInput,
  PasswordInput,
  ScreenContainer,
  ScrollViewRef,
} from '../../../components/common';
import { loginSchema, LoginFormData } from '../schemas/authSchemas';
import { useLoginMutation } from '../api/authApi';
import { useAppDispatch } from '../../../app/hooks';
import { setCredentials } from '../authSlice';
import { saveSecureTokens } from '../../../storage/secureStorage';
import { saveCachedUserProfile } from '../../../storage/preferencesStorage';

interface LoginScreenProps {
  navigation: any;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const { colors, radii } = useTheme();
  const dispatch = useAppDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const [apiError, setApiError] = useState<string | null>(null);
  const scrollRef = useRef<ScrollViewRef | null>(null);

  const ensureFormVisible = useCallback(() => {
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 180);
  }, []);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setApiError(null);
    try {
      const response = await login({
        username: data.username.trim(),
        password: data.password,
        expiresInMins: 1440,
      }).unwrap();

      const token = response.accessToken || response.token || '';
      const refreshToken = response.refreshToken || '';

      await saveSecureTokens(token, refreshToken);

      const userProfile = {
        id: response.id,
        username: response.username,
        email: response.email,
        firstName: response.firstName,
        lastName: response.lastName,
        image: response.image,
      };

      await saveCachedUserProfile(userProfile);

      dispatch(
        setCredentials({
          user: userProfile,
        })
      );
    } catch (err: any) {
      const message =
        err?.data?.message ||
        (err?.status === 'FETCH_ERROR'
          ? 'Network error. Please check your internet connection.'
          : 'Invalid username or password.');
      setApiError(message);
    }
  };

  const fillDemoCredentials = () => {
    setValue('username', 'emilys');
    setValue('password', 'emilyspass');
    setApiError(null);
  };

  return (
    <ScreenContainer scrollable keyboardAvoiding withTopInset scrollRef={scrollRef}>
      <View style={styles.container}>
        {/* Brand Header */}
        <View style={styles.header}>
          <View
            style={[
              styles.logoBadge,
              { backgroundColor: colors.accentSurface, borderColor: colors.border },
            ]}>
            <Feather name="activity" size={28} color={colors.primary} />
          </View>
          <AppText variant="display" style={styles.brandTitle}>
            Scoreline
          </AppText>
          <AppText variant="body" secondary center style={styles.description}>
            Discover clubs, follow leagues, and keep favourites synced offline.
          </AppText>
        </View>

        {/* Frosted Quick-Fill Demo Pill */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={fillDemoCredentials}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel="Auto-fill demo credentials: emilys / emilyspass"
          style={[
            styles.demoBanner,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: radii.card,
            },
          ]}>
          <View style={[styles.demoIcon, { backgroundColor: colors.accentSurface }]}>
            <Feather name="key" size={16} color={colors.primary} />
          </View>
          <View style={styles.demoContent}>
            <AppText variant="label" style={{ color: colors.textPrimary }}>
              Quick Demo Access
            </AppText>
            <AppText variant="caption" secondary>
              Tap to auto-fill emilys / emilyspass
            </AppText>
          </View>
          <Feather name="arrow-right" size={16} color={colors.textSecondary} />
        </TouchableOpacity>

        {/* API Error Feedback */}
        {apiError ? (
          <View
            accessible={true}
            accessibilityRole="alert"
            style={[
              styles.errorBanner,
              {
                backgroundColor: colors.error + '14',
                borderColor: colors.error + '40',
                borderRadius: radii.card,
              },
            ]}>
            <Feather name="alert-triangle" size={18} color={colors.error} style={styles.errorIcon} />
            <AppText variant="bodySmall" style={[styles.errorText, { color: colors.error }]}>
              {apiError}
            </AppText>
          </View>
        ) : null}

        {/* Login Form */}
        <View style={styles.form}>
          <Controller
            control={control}
            name="username"
            render={({ field: { onChange, onBlur, value } }) => (
              <AppTextInput
                label="Username"
                placeholder="Enter your username"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.username?.message}
                autoCapitalize="none"
                autoCorrect={false}
                leftIcon={<Feather name="user" size={18} color={colors.textSecondary} />}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <PasswordInput
                label="Password"
                placeholder="Enter your password"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                onFocus={ensureFormVisible}
                error={errors.password?.message}
                leftIcon={<Feather name="lock" size={18} color={colors.textSecondary} />}
              />
            )}
          />

          <AppButton
            title="Sign In"
            onPress={() => handleSubmit(onSubmit)()}
            loading={isLoading}
            style={styles.submitBtn}
          />

          <View style={styles.registerRow}>
            <AppText variant="bodySmall" secondary>
              Don't have an account?{' '}
            </AppText>
            <TouchableOpacity
              onPress={() => navigation.navigate('Register')}
              style={styles.linkTouch}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <AppText variant="bodyBold" style={{ color: colors.primary }}>
                Create Account
              </AppText>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 32,
  },
  header: {
    alignItems: 'center',
    marginBottom: 28,
  },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  brandTitle: {
    marginBottom: 8,
  },
  description: {
    maxWidth: 300,
    lineHeight: 21,
  },
  demoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    marginBottom: 24,
    minHeight: 60,
  },
  demoIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  demoContent: {
    flex: 1,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    marginBottom: 18,
  },
  errorIcon: {
    marginRight: 10,
  },
  errorText: {
    flex: 1,
  },
  form: {
    width: '100%',
  },
  submitBtn: {
    marginTop: 10,
    marginBottom: 18,
  },
  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 48,
  },
  linkTouch: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
});
