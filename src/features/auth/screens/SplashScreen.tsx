import React, { useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { AppText } from '../../../components/common/AppText';
import { useAppDispatch } from '../../../app/hooks';
import { setCredentials, setInitialized } from '../authSlice';
import { getSecureTokens } from '../../../storage/secureStorage';
import { getCachedUserProfile } from '../../../storage/preferencesStorage';
import { useTheme } from '../../../theme';

export const SplashScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const tokens = await getSecureTokens();
        const cachedUser = await getCachedUserProfile();

        if (tokens && tokens.accessToken && cachedUser) {
          dispatch(
            setCredentials({
              user: cachedUser,
            })
          );
        }
      } catch {
        // Fallback to unauthenticated state
      } finally {
        dispatch(setInitialized(true));
      }
    };

    initializeAuth();
  }, [dispatch]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.brandContainer}>
        <View
          style={[
            styles.iconCircle,
            { backgroundColor: colors.accentSurface, borderColor: colors.border },
          ]}>
          <Feather name="activity" size={34} color={colors.primary} />
        </View>
        <AppText variant="display" style={styles.brandText}>
          Scoreline
        </AppText>
        <AppText variant="bodySmall" secondary style={styles.tagline}>
          Discover. Follow. Stay Connected.
        </AppText>
      </View>
      <View style={styles.footer}>
        <ActivityIndicator size="small" color={colors.primary} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  brandContainer: {
    alignItems: 'center',
  },
  iconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  brandText: {
    letterSpacing: -0.5,
  },
  tagline: {
    marginTop: 6,
  },
  footer: {
    position: 'absolute',
    bottom: 56,
    alignItems: 'center',
  },
});
