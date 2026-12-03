import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  FlatList,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../theme';
import {
  AppText,
  ScreenContainer,
  SearchBar,
  OfflineBanner,
  LoadingSkeleton,
  ErrorState,
  EmptyState,
  CachedDataIndicator,
  SectionHeader,
} from '../../../components';
import { CategoryChip, TeamCard } from '../../../components/sports';
import { API_CONFIG } from '../../../services/api/apiConfig';
import {
  useGetSportsCategoriesQuery,
  useGetTeamsByLeagueQuery,
  useLazySearchTeamsQuery,
} from '../api/sportsApi';
import { Team, SportsListCache } from '../types';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { toggleFavourite, setUserScopedFavourites } from '../../favourites/favouritesSlice';
import {
  saveSportsListCache,
  getSportsListCache,
} from '../../../storage/cacheStorage';
import {
  getUserFavourites,
  saveUserFavourites,
} from '../../../storage/favouritesStorage';
import { setLastRefreshTime } from '../../offline/offlineSlice';

const CATEGORIES = [
  { id: '1', name: 'All Sports', icon: 'globe' },
  { id: '2', name: 'Soccer', icon: 'target' },
  { id: '3', name: 'Basketball', icon: 'circle' },
  { id: '4', name: 'Motorsport', icon: 'compass' },
  { id: '5', name: 'American Football', icon: 'shield' },
  { id: '6', name: 'Ice Hockey', icon: 'zap' },
];

export const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { colors, radii, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const bottomScrollPadding = Math.max(insets.bottom, 10) + 98;

  const user = useAppSelector((state) => state.auth.user);
  const isOnline = useAppSelector((state) => state.offline.isOnline);
  const favourites = useAppSelector((state) => state.favourites.items);

  const [selectedCategory, setSelectedCategory] = useState('All Sports');
  const [selectedLeague, setSelectedLeague] = useState(API_CONFIG.DEFAULT_LEAGUE);
  const [searchQuery, setSearchQuery] = useState('');
  const [cachedData, setCachedData] = useState<SportsListCache | null>(null);
  const [isUsingCache, setIsUsingCache] = useState(false);

  // Real sports categories imagery from TheSportsDB
  const { data: sportsCategories } = useGetSportsCategoriesQuery(undefined, {
    skip: !isOnline,
  });

  // RTK Query for teams by league
  const {
    data: onlineTeams,
    isLoading: isLoadingTeams,
    isFetching: isFetchingTeams,
    isError: isTeamsError,
    refetch: refetchTeams,
  } = useGetTeamsByLeagueQuery(selectedLeague, {
    skip: searchQuery.trim().length > 0,
  });

  // Lazy query for team search
  const [
    triggerSearch,
    { data: searchResults, isFetching: isSearching, isError: isSearchError },
  ] = useLazySearchTeamsQuery();

  // Load user favourites on mount / user change
  useEffect(() => {
    const loadFavourites = async () => {
      if (user?.username) {
        const saved = await getUserFavourites(user.username);
        dispatch(
          setUserScopedFavourites({
            userScopedId: user.username,
            items: saved,
          })
        );
      }
    };
    loadFavourites();
  }, [user?.username, dispatch]);

  // Sync favourites changes to storage
  useEffect(() => {
    if (user?.username && favourites) {
      saveUserFavourites(user.username, favourites);
    }
  }, [favourites, user?.username]);

  // Load cached data when offline or on first launch
  useEffect(() => {
    const loadCache = async () => {
      const cached = await getSportsListCache();
      if (cached) {
        setCachedData(cached);
        if (!isOnline) {
          setIsUsingCache(true);
        }
      }
    };
    loadCache();
  }, [isOnline]);

  // Cache fresh data whenever successfully fetched online
  useEffect(() => {
    if (onlineTeams && onlineTeams.length > 0 && isOnline) {
      saveSportsListCache(onlineTeams, selectedLeague, selectedCategory);
      setCachedData({
        teams: onlineTeams,
        league: selectedLeague,
        sport: selectedCategory,
        timestamp: Date.now(),
      });
      setIsUsingCache(false);
      dispatch(setLastRefreshTime(Date.now()));
    }
  }, [onlineTeams, selectedLeague, selectedCategory, isOnline, dispatch]);

  // Fall back to cache when offline, or on error if matching cached league exists
  useEffect(() => {
    if (!isOnline && cachedData?.teams) {
      setIsUsingCache(true);
    } else if (
      isTeamsError &&
      cachedData?.teams &&
      cachedData.league === selectedLeague
    ) {
      setIsUsingCache(true);
    } else if (onlineTeams && onlineTeams.length > 0) {
      setIsUsingCache(false);
    }
  }, [isOnline, isTeamsError, cachedData, selectedLeague, onlineTeams]);

  // Debounced search handling
  useEffect(() => {
    const query = searchQuery.trim();
    if (query.length >= 2 && isOnline) {
      const timer = setTimeout(() => {
        triggerSearch(query);
      }, 450);
      return () => clearTimeout(timer);
    }
  }, [searchQuery, isOnline, triggerSearch]);

  const handleRefresh = useCallback(() => {
    if (isOnline) {
      refetchTeams();
    }
  }, [isOnline, refetchTeams]);

  // Determine active teams list
  const displayedTeams: Team[] = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length >= 2) {
      if (isOnline) {
        return searchResults || [];
      }
      return (cachedData?.teams || []).filter(
        (t) =>
          t.strTeam.toLowerCase().includes(q) ||
          (t.strLeague || '').toLowerCase().includes(q)
      );
    }
    if (isUsingCache && cachedData?.teams) {
      return cachedData.teams;
    }
    return onlineTeams || [];
  }, [searchQuery, searchResults, isUsingCache, cachedData, onlineTeams, isOnline]);

  const activeLeagueInfo = useMemo(
    () =>
      API_CONFIG.POPULAR_LEAGUES.find((l) => l.name === selectedLeague) ||
      API_CONFIG.POPULAR_LEAGUES[0],
    [selectedLeague]
  );

  const heroImageUrl = useMemo(() => {
    if (!sportsCategories || sportsCategories.length === 0) return undefined;
    const match = sportsCategories.find(
      (cat) => cat.strSport.toLowerCase() === activeLeagueInfo.sport.toLowerCase()
    );
    return match?.strSportThumb;
  }, [sportsCategories, activeLeagueInfo]);

  const isFavourite = (teamId: string) => {
    return favourites.some((item) => item.idTeam === teamId);
  };

  const handleToggleFavourite = (team: Team) => {
    dispatch(toggleFavourite(team));
  };

  const handleTeamPress = (team: Team) => {
    navigation.navigate('TeamDetails', {
      teamId: team.idTeam,
      teamName: team.strTeam,
      initialTeam: team,
    });
  };

  const greetingName = user?.firstName || user?.username || 'Fan';

  return (
    <ScreenContainer withTopInset={true}>
      {/* Clean Header with Personalized Greeting */}
      <View style={styles.header}>
        <View style={styles.greetingContainer}>
          <AppText variant="caption" secondary style={styles.brandEyebrow}>
            SCORELINE
          </AppText>
          <AppText variant="screenTitle" numberOfLines={1}>
            Hello, {greetingName}
          </AppText>
        </View>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => navigation.navigate('ProfileTab')}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel="Open profile"
          style={[
            styles.profileIconButton,
            {
              backgroundColor: colors.card,
              borderColor: isDark ? colors.glassHighlight : colors.border,
            },
          ]}>
          <Feather name="user" size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {!isOnline && <OfflineBanner />}

      <FlatList
        data={displayedTeams}
        keyExtractor={(item) => item.idTeam}
        renderItem={({ item }) => (
          <TeamCard
            team={item}
            isFavourite={isFavourite(item.idTeam)}
            onPress={() => handleTeamPress(item)}
            onToggleFavourite={() => handleToggleFavourite(item)}
          />
        )}
        contentContainerStyle={[styles.listContent, { paddingBottom: bottomScrollPadding }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetchingTeams && !isLoadingTeams}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListHeaderComponent={
          <View style={styles.headerComponent}>
            {/* Floating Search Bar */}
            <SearchBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search teams across all sports..."
              style={styles.searchBar}
            />

            {/* Offline Cache Indicator */}
            {isUsingCache && cachedData?.timestamp ? (
              <CachedDataIndicator timestamp={cachedData.timestamp} />
            ) : null}

            {searchQuery.trim().length > 0 ? (
              <AppText variant="label" secondary style={styles.searchNotice}>
                Results for "{searchQuery.trim()}"
              </AppText>
            ) : (
              <>
                {/* Segmented Sports Categories */}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chipsScroll}>
                  {CATEGORIES.map((cat) => (
                    <CategoryChip
                      key={cat.id}
                      label={cat.name}
                      icon={cat.icon}
                      selected={selectedCategory === cat.name}
                      onPress={() => {
                        setSelectedCategory(cat.name);
                        const matchedLeague = API_CONFIG.POPULAR_LEAGUES.find(
                          (l) => l.sport.toLowerCase() === cat.name.toLowerCase()
                        );
                        if (matchedLeague) {
                          setSelectedLeague(matchedLeague.name);
                        }
                      }}
                    />
                  ))}
                </ScrollView>

                {/* Editorial Sports Imagery Card */}
                <View
                  style={[
                    styles.heroCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      borderRadius: radii.card,
                    },
                  ]}>
                  {heroImageUrl ? (
                    <Image
                      source={{ uri: heroImageUrl }}
                      style={styles.heroImage}
                      resizeMode="cover"
                    />
                  ) : null}
                  <View
                    style={[
                      styles.heroOverlay,
                      !heroImageUrl && { backgroundColor: colors.accentSurface },
                    ]}>
                    <View style={styles.heroTopRow}>
                      <View
                        style={[
                          styles.sportPill,
                          {
                            backgroundColor: heroImageUrl
                              ? 'rgba(16, 20, 24, 0.68)'
                              : colors.surface,
                          },
                        ]}>
                        <AppText
                          variant="caption"
                          style={{
                            color: heroImageUrl ? '#FFFFFF' : colors.primary,
                            fontWeight: '700',
                          }}>
                          {activeLeagueInfo.sport.toUpperCase()}
                        </AppText>
                      </View>
                    </View>
                    <View>
                      <AppText
                        variant="sectionTitle"
                        style={{ color: heroImageUrl ? '#FFFFFF' : colors.textPrimary }}>
                        {selectedLeague}
                      </AppText>
                      <AppText
                        variant="bodySmall"
                        style={{
                          color: heroImageUrl ? 'rgba(245, 247, 250, 0.85)' : colors.textSecondary,
                          marginTop: 4,
                        }}>
                        Official club rosters, badges, and venue details
                      </AppText>
                    </View>
                  </View>
                </View>

                {/* Popular Leagues Selector */}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.leaguesScroll}>
                  {API_CONFIG.POPULAR_LEAGUES.map((league) => {
                    const active = selectedLeague === league.name;
                    return (
                      <TouchableOpacity
                        key={league.id}
                        activeOpacity={0.78}
                        onPress={() => {
                          setSelectedLeague(league.name);
                          setSelectedCategory(league.sport);
                        }}
                        style={[
                          styles.leaguePill,
                          {
                            backgroundColor: active ? colors.primary : colors.card,
                            borderColor: active ? colors.primary : colors.border,
                            borderRadius: radii.chip,
                          },
                        ]}>
                        <AppText
                          variant="caption"
                          style={{
                            color: active
                              ? colors.primaryTextOnAccent
                              : colors.textSecondary,
                            fontWeight: active ? '700' : '500',
                          }}>
                          {league.name}
                        </AppText>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>

                <SectionHeader
                  title="Clubs"
                  actionText={
                    displayedTeams.length > 0 ? `${displayedTeams.length} teams` : undefined
                  }
                  style={styles.sectionHeader}
                />
              </>
            )}
          </View>
        }
        ListEmptyComponent={
          isLoadingTeams || isSearching ? (
            <LoadingSkeleton count={5} />
          ) : (isTeamsError || isSearchError) && !isUsingCache ? (
            <ErrorState
              title="Unable to load sports data"
              message={
                isOnline
                  ? "We couldn't connect to TheSportsDB right now. Please retry shortly."
                  : 'You are currently offline and no saved data was found for this league.'
              }
              onRetry={handleRefresh}
            />
          ) : (
            <EmptyState
              icon={searchQuery ? 'search' : 'shield'}
              title={searchQuery ? 'No teams found' : 'No teams available'}
              description={
                searchQuery
                  ? `No clubs matched "${searchQuery.trim()}". Try another team name.`
                  : 'No teams returned for this league. Select another league above.'
              }
              actionText={searchQuery ? 'Clear Search' : undefined}
              onAction={() => setSearchQuery('')}
            />
          )
        }
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 10,
  },
  greetingContainer: {
    flex: 1,
    paddingRight: 12,
  },
  brandEyebrow: {
    letterSpacing: 1.8,
    fontWeight: '700',
    fontSize: 11,
    marginBottom: 2,
  },
  profileIconButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingHorizontal: 20,
  },
  headerComponent: {
    paddingTop: 8,
  },
  searchBar: {
    marginBottom: 16,
  },
  searchNotice: {
    marginBottom: 14,
  },
  chipsScroll: {
    paddingBottom: 16,
  },
  heroCard: {
    height: 148,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 14,
    position: 'relative',
  },
  heroImage: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(16, 20, 24, 0.56)',
    padding: 18,
    justifyContent: 'space-between',
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sportPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9999,
  },
  leaguesScroll: {
    paddingBottom: 14,
  },
  leaguePill: {
    paddingVertical: 9,
    paddingHorizontal: 15,
    borderWidth: 1,
    marginRight: 8,
    minHeight: 38,
    justifyContent: 'center',
  },
  sectionHeader: {
    marginBottom: 4,
  },
});
