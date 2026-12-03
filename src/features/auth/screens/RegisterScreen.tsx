import React, { useState, useRef, useCallback } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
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
  AppHeader,
  ConfirmationDialog,
} from '../../../components/common';
import { registerSchema, RegisterFormData } from '../schemas/authSchemas';
import { useRegisterMutation } from '../api/authApi';

interface RegisterScreenProps {
  navigation: any;
}

export const RegisterScreen: React.FC<RegisterScreenProps> = ({ navigation }) => {
  const { colors, radii } = useTheme();
  const [register, { isLoading }] = useRegisterMutation();
  const [apiError, setApiError] = useState<string | null>(null);
  const [showSimulatedModal, setShowSimulatedModal] = useState(false);
  const [registeredUsername, setRegisteredUsername] = useState('');
  const scrollRef = useRef<ScrollViewRef | null>(null);

  const ensureBottomFieldsVisible = useCallback(() => {
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 180);
  }, []);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    setApiError(null);
    try {
      const response = await register({
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        username: data.username.trim().toLowerCase(),
        email: data.email.trim().toLowerCase(),
        password: data.password,
      }).unwrap();

      setRegisteredUsername(response.username || data.username);
      setShowSimulatedModal(true);
    } catch (err: any) {
      const message =
        err?.data?.message ||
        (err?.status === 'FETCH_ERROR'
          ? 'Network error. Please check your internet connection.'
          : 'Registration failed. Please check your details and try again.');
      setApiError(message);
    }
  };

  const handleSimulatedSuccessConfirm = () => {
    setShowSimulatedModal(false);
    navigation.navigate('Login');
  };

  return (
    <ScreenContainer scrollable keyboardAvoiding withTopInset scrollRef={scrollRef}>
      <AppHeader
        showBack
        onBack={() => navigation.goBack()}
        title="Create Account"
      />

      <View style={styles.container}>
        <AppText variant="body" secondary style={styles.subtitle}>
          Join Scoreline to discover clubs and save favourites offline.
        </AppText>

        {/* Minimal inline DummyJSON note */}
        <View style={styles.noticeRow}>
          <Feather name="info" size={15} color={colors.textSecondary} style={styles.noticeIcon} />
          <AppText variant="caption" secondary style={styles.noticeText}>
            DummyJSON simulates account creation. Sign in with demo account emilys / emilyspass.
          </AppText>
        </View>

        {/* Error Banner */}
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

        {/* Registration Fields */}
        <View style={styles.nameRow}>
          <View style={styles.nameField}>
            <Controller
              control={control}
              name="firstName"
              render={({ field: { onChange, onBlur, value } }) => (
                <AppTextInput
                  label="First Name"
                  placeholder="John"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.firstName?.message}
                />
              )}
            />
          </View>
          <View style={styles.nameField}>
            <Controller
              control={control}
              name="lastName"
              render={({ field: { onChange, onBlur, value } }) => (
                <AppTextInput
                  label="Last Name"
                  placeholder="Doe"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.lastName?.message}
                />
              )}
            />
          </View>
        </View>

        <Controller
          control={control}
          name="username"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppTextInput
              label="Username"
              placeholder="e.g. johndoe"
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
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppTextInput
              label="Email"
              placeholder="john@example.com"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.email?.message}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              leftIcon={<Feather name="mail" size={18} color={colors.textSecondary} />}
            />
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <PasswordInput
              label="Password"
              placeholder="Minimum 8 characters"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              onFocus={ensureBottomFieldsVisible}
              error={errors.password?.message}
              leftIcon={<Feather name="lock" size={18} color={colors.textSecondary} />}
            />
          )}
        />

        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { onChange, onBlur, value } }) => (
            <PasswordInput
              label="Confirm Password"
              placeholder="Re-enter your password"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              onFocus={ensureBottomFieldsVisible}
              error={errors.confirmPassword?.message}
              leftIcon={<Feather name="shield" size={18} color={colors.textSecondary} />}
            />
          )}
        />

        <AppButton
          title="Create Account"
          onPress={() => handleSubmit(onSubmit)()}
          loading={isLoading}
          style={styles.submitBtn}
        />

        <View style={styles.loginRow}>
          <AppText variant="bodySmall" secondary>
            Already have an account?{' '}
          </AppText>
          <TouchableOpacity
            onPress={() => navigation.navigate('Login')}
            style={styles.linkTouch}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <AppText variant="bodyBold" style={{ color: colors.primary }}>
              Sign In
            </AppText>
          </TouchableOpacity>
        </View>
      </View>

      {/* Confirmation of Simulated Registration */}
      <ConfirmationDialog
        visible={showSimulatedModal}
        icon="check-circle"
        title="Account Simulated"
        message={`Welcome ${registeredUsername}! DummyJSON does not persist new mock accounts remotely. Please sign in using the verified demo credentials (emilys / emilyspass).`}
        confirmText="Go to Sign In"
        cancelText="Close"
        onConfirm={handleSimulatedSuccessConfirm}
        onCancel={handleSimulatedSuccessConfirm}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 32,
  },
  subtitle: {
    marginBottom: 14,
  },
  noticeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 22,
  },
  noticeIcon: {
    marginRight: 8,
  },
  noticeText: {
    flex: 1,
    lineHeight: 18,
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
  nameRow: {
    flexDirection: 'row',
    gap: 12,
  },
  nameField: {
    flex: 1,
  },
  submitBtn: {
    marginTop: 10,
    marginBottom: 16,
  },
  loginRow: {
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
