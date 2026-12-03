export interface SportCategory {
  idSport: string;
  strSport: string;
  strFormat?: string;
  strSportThumb?: string;
  strSportThumbBW?: string;
  strSportIconGreen?: string;
  strSportDescription?: string;
}

export interface SportLeague {
  idLeague: string;
  strLeague: string;
  strSport: string;
  strLeagueAlternate?: string;
}

export interface Team {
  idTeam: string;
  strTeam: string;
  strTeamShort?: string;
  strAlternate?: string;
  strTeamAlternate?: string;
  intFormedYear?: string;
  strSport: string;
  strLeague?: string;
  idLeague?: string;
  strDivision?: string | null;
  strManager?: string;
  strStadium?: string;
  strLocation?: string;
  strKeywords?: string;
  strStadiumThumb?: string;
  strStadiumDescription?: string;
  strStadiumLocation?: string;
  intStadiumCapacity?: string;
  strWebsite?: string;
  strFacebook?: string;
  strTwitter?: string;
  strInstagram?: string;
  strYoutube?: string;
  strDescriptionEN?: string;
  strCountry?: string;
  strTeamBadge?: string;
  strBadge?: string;
  strTeamJersey?: string;
  strEquipment?: string;
  strTeamLogo?: string;
  strLogo?: string;
  strTeamFanart1?: string;
  strFanart1?: string;
  strFanart2?: string;
  strFanart3?: string;
  strFanart4?: string;
  strTeamBanner?: string;
  strBanner?: string;
  strColour1?: string;
  strColour2?: string;
  strColour3?: string;
  cachedAt?: number;
}

export interface SportsListCache {
  league: string;
  sport: string;
  teams: Team[];
  timestamp: number;
}

export interface TeamDetailsCache {
  [teamId: string]: {
    team: Team;
    timestamp: number;
  };
}
