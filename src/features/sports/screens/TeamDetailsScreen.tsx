import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  Image,
  TouchableOpacity,
  Linking,
  StyleSheet,
  Alert,
  RefreshControl,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../../../theme';
import {
  AppText,
  AppButton,
  ScreenContainer,
  ImageWithFallback,
  OfflineBanner,
  LoadingSkeleton,
  ErrorState,
  CachedDataIndicator,
} from '../../../components';
import { FavouriteButton } from '../../../components/sports';
import { HomeStackParamList } from '../../../navigation/types';
import { useGetTeamDetailsQuery } from '../api/sportsApi';
import { Team } from '../types';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { toggleFavourite } from '../../favourites/favouritesSlice';
import {
  saveTeamDetailsCache,
  getCachedTeamDetails,
  getSportsListCache,
} from '../../../storage/cacheStorage';

type Props = NativeStackScreenProps<HomeStackParamList, 'TeamDetails'>;

export const TeamDetailsScreen: React.FC<Props> = ({ route, navigation }) => {
  const { teamId } = route.params;
  const { colors, radii, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const bottomScrollPadding = Math.max(insets.bottom, 10) + 98;

  const isOnline = useAppSelector((state) => state.offline.isOnline);
  const favourites = useAppSelector((state) => state.favourites.items);

  const [cachedTeam, setCachedTeam] = useState<Team | null>(null);
  const [isUsingCache, setIsUsingCache] = useState(false);

  const {
    data: onlineTeam,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetTeamDetailsQuery(teamId, {
    skip: !isOnline,
  });

  useEffect(() => {
    const loadCache = async () => {
      const cached = await getCachedTeamDetails(teamId);
      if (cached) {
        setCachedTeam(cached);
        if (!isOnline) {
          setIsUsingCache(true);
        }
        return;
      }

      const favMatch = favourites.find((item) => item.idTeam === teamId);
      if (favMatch) {
        setCachedTeam(favMatch);
        if (!isOnline) {
          setIsUsingCache(true);
        }
        return;
      }

      const listCache = await getSportsListCache();
      const listMatch = listCache?.teams.find((item) => item.idTeam === teamId);
      if (listMatch) {
        setCachedTeam(listMatch);
        if (!isOnline) {
          setIsUsingCache(true);
        }
      }
    };
    loadCache();
  }, [teamId, isOnline, favourites]);

  useEffect(() => {
    if (onlineTeam && isOnline) {
      saveTeamDetailsCache(onlineTeam);
      setCachedTeam(onlineTeam);
      setIsUsingCache(false);
    }
  }, [onlineTeam, isOnline]);

  useEffect(() => {
    if ((!isOnline || isError) && cachedTeam) {
      setIsUsingCache(true);
    }
  }, [isOnline, isError, cachedTeam]);

  const team: Team | null = onlineTeam || cachedTeam;
  const isFav = favourites.some((item) => item.idTeam === teamId);

  const handleToggleFavourite = () => {
    if (team) {
      dispatch(toggleFavourite(team));
    } else {
      dispatch(
        toggleFavourite({
          idTeam: teamId,
          strTeam: 'Sports Team',
          strSport: 'Sports',
        })
      );
    }
  };

  const handleOpenWebsite = async (url?: string) => {
    if (!url) return;
    try {
      const formattedUrl =
        url.startsWith('http://') || url.startsWith('https://')
          ? url
          : `https://${url}`;
      const canOpen = await Linking.canOpenURL(formattedUrl);
      if (canOpen) {
        await Linking.openURL(formattedUrl);
      } else {
        Alert.alert('Unable to open link', 'The provided URL cannot be opened.');
      }
    } catch {
      Alert.alert('Error', 'Could not open team website.');
    }
  };

  const badgeUrl = team?.strBadge || team?.strTeamBadge;
  const bannerUrl =
    team?.strBanner ||
    team?.strTeamBanner ||
    team?.strFanart1 ||
    team?.strTeamFanart1 ||
    team?.strStadiumThumb;
  const locationText = team?.strLocation || team?.strStadiumLocation;
  const alternateText = team?.strTeamAlternate || team?.strAlternate;

  return (
    <ScreenContainer withTopInset={false}>
      {/* Floating Liquid Glass Action Controls */}
      <View
        pointerEvents="box-none"
        style={[styles.floatingNav, { top: Math.max(insets.top, 12) + 8 }]}>
        <TouchableOpacity
          activeOpacity={0.78}
          onPress={() => navigation.goBack()}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={[
            styles.floatingBtn,
            {
              backgroundColor: colors.glassPill,
              borderColor: isDark ? colors.glassHighlight : colors.border,
            },
          ]}>
          <Feather name="arrow-left" size={20} color={colors.textPrimary} />
        </TouchableOpacity>

        <FavouriteButton
          isFavourite={isFav}
          onToggle={handleToggleFavourite}
          size={20}
          style={{
            backgroundColor: isFav ? colors.error + '22' : colors.glassPill,
            borderColor: isFav
              ? colors.error + '45'
              : isDark
              ? colors.glassHighlight
              : colors.border,
          }}
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomScrollPadding }}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={() => {
              refetch();
            }}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }>
        {/* Hero Media Header */}
        <View style={[styles.heroMedia, { backgroundColor: colors.accentSurface }]}>
          {bannerUrl ? (
            <Image
              source={{ uri: bannerUrl }}
              style={styles.heroImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.heroPlaceholder}>
              <Feather name="shield" size={44} color={colors.primary} />
            </View>
          )}
          <View style={styles.heroScrim} />
        </View>

        <View style={styles.bodyContainer}>
          {/* Overlapping Badge & Club Identity */}
          <View style={styles.identitySection}>
            <ImageWithFallback
              uri={badgeUrl}
              fallbackIcon="shield"
              fallbackIconSize={36}
              containerStyle={[
                styles.badgeContainer,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            />

            <AppText variant="screenTitle" style={styles.teamTitle}>
              {team?.strTeam || 'Team Details'}
            </AppText>

            {alternateText ? (
              <AppText variant="bodySmall" secondary style={styles.altName}>
                {alternateText}
              </AppText>
            ) : null}

            <View style={styles.pillsRow}>
              {team?.strSport ? (
                <View style={[styles.metaPill, { backgroundColor: colors.accentSurface }]}>
                  <Feather name="activity" size={13} color={colors.primary} style={styles.pillIcon} />
                  <AppText variant="caption" style={{ color: colors.primary, fontWeight: '700' }}>
                    {team.strSport}
                  </AppText>
                </View>
              ) : null}
              {team?.strCountry ? (
                <View
                  style={[
                    styles.metaPill,
                    { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
                  ]}>
                  <Feather name="map-pin" size={13} color={colors.textSecondary} style={styles.pillIcon} />
                  <AppText variant="caption" secondary>
                    {team.strCountry}
                  </AppText>
                </View>
              ) : null}
              {team?.intFormedYear ? (
                <View
                  style={[
                    styles.metaPill,
                    { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
                  ]}>
                  <Feather name="calendar" size={13} color={colors.textSecondary} style={styles.pillIcon} />
                  <AppText variant="caption" secondary>
                    Est. {team.intFormedYear}
                  </AppText>
                </View>
              ) : null}
            </View>
          </View>

          {!isOnline && <OfflineBanner style={styles.offlineBanner} />}

          {isLoading && !team ? (
            <LoadingSkeleton count={3} />
          ) : isError && !team ? (
            <ErrorState
              title="Details Unavailable"
              message={
                isOnline
                  ? 'Failed to load details for this team from TheSportsDB. Please retry.'
                  : "You're offline and this team's details haven't been saved yet."
              }
              onRetry={() => refetch()}
            />
          ) : team ? (
            <>
              {isUsingCache && team.cachedAt ? (
                <CachedDataIndicator timestamp={team.cachedAt} />
              ) : null}

              {/* Favourite CTA */}
              <AppButton
                title={isFav ? 'Saved in Favourites' : 'Save to Favourites'}
                variant={isFav ? 'outline' : 'primary'}
                onPress={handleToggleFavourite}
                leftIcon={
                  <Feather
                    name="heart"
                    size={17}
                    color={isFav ? colors.primary : colors.primaryTextOnAccent}
                  />
                }
                style={styles.favouriteActionButton}
              />

              {/* Competition Card */}
              {team.strLeague ? (
                <View
                  style={[
                    styles.infoCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      borderRadius: radii.card,
                    },
                  ]}>
                  <View style={styles.cardHeader}>
                    <Feather name="award" size={17} color={colors.primary} style={styles.cardIcon} />
                    <AppText variant="label" secondary>
                      Competition
                    </AppText>
                  </View>
                  <AppText variant="cardTitle" style={styles.cardValue}>
                    {team.strLeague}
                  </AppText>
                  {team.strDivision ? (
                    <AppText variant="bodySmall" secondary style={styles.cardSub}>
                      Division: {team.strDivision}
                    </AppText>
                  ) : null}
                </View>
              ) : null}

              {/* Venue Card */}
              {team.strStadium ? (
                <View
                  style={[
                    styles.infoCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      borderRadius: radii.card,
                    },
                  ]}>
                  <View style={styles.cardHeader}>
                    <Feather name="home" size={17} color={colors.primary} style={styles.cardIcon} />
                    <AppText variant="label" secondary>
                      Home Venue
                    </AppText>
                  </View>
                  <AppText variant="cardTitle" style={styles.cardValue}>
                    {team.strStadium}
                  </AppText>
                  {locationText || team.intStadiumCapacity ? (
                    <View style={styles.venueMetaRow}>
                      {locationText ? (
                        <View style={styles.inlineMeta}>
                          <Feather name="map-pin" size={13} color={colors.textSecondary} style={styles.miniIcon} />
                          <AppText variant="bodySmall" secondary>
                            {locationText}
                          </AppText>
                        </View>
                      ) : null}
                      {team.intStadiumCapacity ? (
                        <View style={styles.inlineMeta}>
                          <Feather name="users" size={13} color={colors.textSecondary} style={styles.miniIcon} />
                          <AppText variant="bodySmall" secondary>
                            {Number(team.intStadiumCapacity).toLocaleString()}
                          </AppText>
                        </View>
                      ) : null}
                    </View>
                  ) : null}
                  {team.strStadiumDescription ? (
                    <AppText variant="bodySmall" secondary style={styles.stadiumDesc}>
                      {team.strStadiumDescription}
                    </AppText>
                  ) : null}
                </View>
              ) : null}

              {/* Overview Card */}
              {team.strDescriptionEN ? (
                <View
                  style={[
                    styles.infoCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      borderRadius: radii.card,
                    },
                  ]}>
                  <View style={styles.cardHeader}>
                    <Feather name="info" size={17} color={colors.primary} style={styles.cardIcon} />
                    <AppText variant="label" secondary>
                      About the Club
                    </AppText>
                  </View>
                  <AppText variant="body" style={styles.descriptionText}>
                    {team.strDescriptionEN}
                  </AppText>
                </View>
              ) : null}

              {/* Official Website */}
              {team.strWebsite ? (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => handleOpenWebsite(team.strWebsite)}
                  accessible={true}
                  accessibilityRole="link"
                  accessibilityLabel={`Visit official website: ${team.strWebsite}`}
                  style={[
                    styles.websiteCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      borderRadius: radii.card,
                    },
                  ]}>
                  <View style={[styles.webIconBox, { backgroundColor: colors.accentSurface }]}>
                    <Feather name="globe" size={18} color={colors.primary} />
                  </View>
                  <View style={styles.webContent}>
                    <AppText variant="cardTitle">Official Website</AppText>
                    <AppText variant="caption" secondary numberOfLines={1}>
                      {team.strWebsite}
                    </AppText>
                  </View>
                  <Feather name="external-link" size={18} color={colors.textSecondary} />
                </TouchableOpacity>
              ) : null}
            </>
          ) : null}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  floatingNav: {
    position: 'absolute',
    left: 20,
    right: 20,
    zIndex: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  floatingBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroMedia: {
    width: '100%',
    height: 220,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroScrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(16, 20, 24, 0.22)',
  },
  bodyContainer: {
    paddingHorizontal: 20,
  },
  identitySection: {
    marginTop: -44,
    marginBottom: 20,
  },
  badgeContainer: {
    width: 86,
    height: 86,
    borderRadius: 43,
    borderWidth: 1,
    padding: 10,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  teamTitle: {
    marginBottom: 4,
  },
  altName: {
    marginBottom: 4,
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 9999,
  },
  pillIcon: {
    marginRight: 6,
  },
  offlineBanner: {
    marginBottom: 14,
  },
  favouriteActionButton: {
    marginBottom: 16,
  },
  infoCard: {
    padding: 18,
    borderWidth: 1,
    marginBottom: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardIcon: {
    marginRight: 8,
  },
  cardValue: {
    marginBottom: 2,
  },
  cardSub: {
    marginTop: 2,
  },
  venueMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginTop: 6,
  },
  inlineMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  miniIcon: {
    marginRight: 5,
  },
  stadiumDesc: {
    marginTop: 10,
    lineHeight: 20,
  },
  descriptionText: {
    lineHeight: 23,
  },
  websiteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
    minHeight: 68,
  },
  webIconBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  webContent: {
    flex: 1,
    paddingRight: 8,
  },
});
