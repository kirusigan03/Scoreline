import React from 'react';
import {
  TouchableOpacity,
  View,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from '../common/AppText';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { FavouriteButton } from './FavouriteButton';

export interface TeamCardData {
  idTeam: string;
  strTeam: string;
  strSport?: string;
  strLeague?: string;
  strCountry?: string;
  strBadge?: string;
  strTeamBadge?: string;
}

export interface TeamCardProps {
  team: TeamCardData;
  isFavourite?: boolean;
  onPress: () => void;
  onToggleFavourite: () => void;
  style?: ViewStyle;
}

export const TeamCard: React.FC<TeamCardProps> = ({
  team,
  isFavourite = false,
  onPress,
  onToggleFavourite,
  style,
}) => {
  const { colors, radii } = useTheme();

  const badgeUrl = team.strBadge || team.strTeamBadge;
  const metaParts = [team.strLeague, team.strCountry].filter(Boolean);
  const subtitle =
    metaParts.length > 0
      ? metaParts.join(' • ')
      : team.strSport || 'Sports Club';

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={onPress}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={`${team.strTeam}, ${subtitle}`}
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: radii.card,
        },
        style,
      ]}>
      <ImageWithFallback
        uri={badgeUrl}
        fallbackIcon="shield"
        fallbackIconSize={26}
        containerStyle={[
          styles.badgeContainer,
          { backgroundColor: colors.background },
        ]}
      />
      <View style={styles.content}>
        <AppText variant="cardTitle" numberOfLines={1} style={styles.teamName}>
          {team.strTeam}
        </AppText>
        <AppText variant="bodySmall" secondary numberOfLines={1}>
          {subtitle}
        </AppText>
      </View>
      <FavouriteButton
        isFavourite={isFavourite}
        onToggle={onToggleFavourite}
        size={18}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingLeft: 14,
    paddingRight: 14,
    borderWidth: 1,
    marginBottom: 12,
    minHeight: 80,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  badgeContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    marginRight: 14,
    padding: 6,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingRight: 12,
  },
  teamName: {
    marginBottom: 3,
  },
});
