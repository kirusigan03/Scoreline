import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../theme';
import {
  AppText,
  ScreenContainer,
  AppHeader,
  SettingsRow,
  ThemeToggle,
  ConfirmationDialog,
  OfflineBanner,
} from '../../../components';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { logout } from '../../auth/authSlice';
import { clearUserFavourites } from '../../favourites/favouritesSlice';
import { clearSecureTokens } from '../../../storage/secureStorage';
import { clearCachedUserProfile } from '../../../storage/preferencesStorage';

export const ProfileScreen: React.FC = () => {
  const { colors, isDark, radii } = useTheme();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const bottomScrollPadding = Math.max(insets.bottom, 10) + 98;

  const user = useAppSelector((state) => state.auth.user);
  const isOnline = useAppSelector((state) => state.offline.isOnline);
  const lastRefreshTimestamp = useAppSelector(
    (state) => state.offline.lastRefreshTimestamp
  );
  const favouritesCount = useAppSelector((state) => state.favourites.items.length);

  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  const handleConfirmLogout = async () => {
    setShowLogoutDialog(false);
    await clearSecureTokens();
    await clearCachedUserProfile();
    dispatch(clearUserFavourites());
    dispatch(logout());
  };

  const fullName =
    user?.firstName && user?.lastName
      ? `${user.firstName} ${user.lastName}`
      : user?.username || 'Scoreline Fan';

  const lastRefreshFormatted = lastRefreshTimestamp
    ? new Date(lastRefreshTimestamp).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Not synced';

  return (
    <ScreenContainer withTopInset={true}>
      <AppHeader title="Profile" />

      {!isOnline && <OfflineBanner />}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomScrollPadding }]}>
        {/* Marble User Profile Card */}
        <View
          style={[
            styles.profileCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: radii.modal,
            },
          ]}>
          <View
            style={[
              styles.profileIconCircle,
              {
                backgroundColor: colors.surface,
                borderColor: isDark ? colors.glassHighlight : colors.border,
              },
            ]}>
            <Feather name="user" size={32} color={colors.primary} />
          </View>
          <AppText variant="sectionTitle" center style={styles.name}>
            {fullName}
          </AppText>
          <AppText variant="bodySmall" secondary center>
            @{user?.username || 'user'}
          </AppText>
          {user?.email ? (
            <View style={styles.emailRow}>
              <Feather name="mail" size={13} color={colors.textSecondary} style={styles.emailIcon} />
              <AppText variant="caption" secondary>
                {user.email}
              </AppText>
            </View>
          ) : null}

          <View style={[styles.statsDivider, { backgroundColor: colors.border }]} />

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <AppText variant="sectionTitle" style={{ color: colors.primary }}>
                {favouritesCount}
              </AppText>
              <AppText variant="caption" secondary>
                Saved Clubs
              </AppText>
            </View>
            <View style={[styles.statDividerVertical, { backgroundColor: colors.border }]} />
            <View style={styles.statItem}>
              <View style={styles.statusDotRow}>
                <View
                  style={[
                    styles.statusDot,
                    { backgroundColor: isOnline ? colors.success : colors.warning },
                  ]}
                />
                <AppText variant="label" style={{ color: isOnline ? colors.success : colors.warning }}>
                  {isOnline ? 'Online' : 'Offline'}
                </AppText>
              </View>
              <AppText variant="caption" secondary>
                Network
              </AppText>
            </View>
          </View>
        </View>

        {/* Appearance */}
        <AppText variant="label" secondary style={styles.sectionLabel}>
          APPEARANCE
        </AppText>
        <View
          style={[
            styles.themeCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: radii.card,
            },
          ]}>
          <View style={styles.themeText}>
            <AppText variant="cardTitle">Theme</AppText>
            <AppText variant="caption" secondary>
              {isDark ? 'Dark mode active' : 'Light mode active'}
            </AppText>
          </View>
          <ThemeToggle />
        </View>

        {/* Connectivity & Data */}
        <AppText variant="label" secondary style={styles.sectionLabel}>
          CONNECTIVITY & DATA
        </AppText>
        <SettingsRow
          icon={isOnline ? 'wifi' : 'wifi-off'}
          title="Connection State"
          subtitle={isOnline ? 'Live updates enabled' : 'Using cached data offline'}
          value={isOnline ? 'Online' : 'Offline'}
          showChevron={false}
        />
        <SettingsRow
          icon="clock"
          title="Last Synchronized"
          subtitle="Most recent API refresh"
          value={lastRefreshFormatted}
          showChevron={false}
        />

        {/* Application Info */}
        <AppText variant="label" secondary style={styles.sectionLabel}>
          ABOUT
        </AppText>
        <SettingsRow
          icon="shield"
          title="Scoreline"
          subtitle="Discover. Follow. Stay Connected."
          value="v1.0.0"
          showChevron={false}
        />
        <SettingsRow
          icon="book-open"
          title="Module IN3210"
          subtitle="Assignment 2 • Discovery App"
          value="234109F"
          showChevron={false}
        />
        <SettingsRow
          icon="database"
          title="Sports Data"
          subtitle="TheSportsDB API"
          showChevron={false}
        />

        {/* Sign Out */}
        <View style={styles.logoutWrapper}>
          <SettingsRow
            icon="log-out"
            title="Sign Out"
            subtitle="Clears active session tokens"
            destructive
            onPress={() => setShowLogoutDialog(true)}
            showChevron={false}
          />
        </View>
      </ScrollView>

      <ConfirmationDialog
        visible={showLogoutDialog}
        icon="log-out"
        title="Sign Out"
        message="Sign out of Scoreline? Your saved clubs will remain stored for your next login."
        confirmText="Sign Out"
        cancelText="Cancel"
        isDestructive
        onConfirm={handleConfirmLogout}
        onCancel={() => setShowLogoutDialog(false)}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  profileCard: {
    padding: 24,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: 24,
  },
  profileIconCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  name: {
    marginBottom: 4,
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  emailIcon: {
    marginRight: 6,
  },
  statsDivider: {
    height: 1,
    width: '100%',
    marginVertical: 18,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statDividerVertical: {
    width: 1,
    height: 34,
  },
  statusDotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  sectionLabel: {
    letterSpacing: 1,
    fontSize: 11,
    marginBottom: 10,
    marginLeft: 4,
    marginTop: 6,
  },
  themeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    marginBottom: 18,
  },
  themeText: {
    flex: 1,
    paddingRight: 12,
  },
  logoutWrapper: {
    marginTop: 10,
  },
});
