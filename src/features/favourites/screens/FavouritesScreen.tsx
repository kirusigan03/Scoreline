import React from 'react';
import {
  View,
  FlatList,
  StyleSheet,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../theme';
import {
  AppText,
  ScreenContainer,
  AppHeader,
  EmptyState,
  OfflineBanner,
} from '../../../components';
import { TeamCard } from '../../../components/sports';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { toggleFavourite } from '../favouritesSlice';
import { Team } from '../../sports/types';

export const FavouritesScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const bottomScrollPadding = Math.max(insets.bottom, 10) + 98;

  const isOnline = useAppSelector((state) => state.offline.isOnline);
  const favourites = useAppSelector((state) => state.favourites.items);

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

  const handleExplorePress = () => {
    navigation.navigate('HomeTab');
  };

  const countText =
    favourites.length === 1
      ? '1 club saved offline'
      : `${favourites.length} clubs saved offline`;

  return (
    <ScreenContainer withTopInset={true}>
      <AppHeader
        title="Saved Clubs"
        subtitle={favourites.length > 0 ? countText : undefined}
      />

      {!isOnline && <OfflineBanner />}

      <FlatList
        data={favourites}
        keyExtractor={(item) => item.idTeam}
        renderItem={({ item }) => (
          <TeamCard
            team={item}
            isFavourite={true}
            onPress={() => handleTeamPress(item)}
            onToggleFavourite={() => handleToggleFavourite(item)}
          />
        )}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: bottomScrollPadding },
          favourites.length === 0 && styles.emptyListContent,
        ]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          favourites.length > 0 ? (
            <View style={styles.offlineHintRow}>
              <Feather name="check-circle" size={14} color={colors.primary} style={styles.noticeIcon} />
              <AppText variant="caption" secondary style={styles.noticeText}>
                Available offline anytime, even without an active connection.
              </AppText>
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          <EmptyState
            icon="heart"
            title="No saved clubs yet"
            description="Tap the heart icon on any team to keep its details available offline."
            actionText="Explore Clubs"
            onAction={handleExplorePress}
          />
        }
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  offlineHintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  noticeIcon: {
    marginRight: 8,
  },
  noticeText: {
    flex: 1,
    lineHeight: 18,
  },
});
