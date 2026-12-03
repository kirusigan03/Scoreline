import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { API_CONFIG } from '../../../services/api/apiConfig';
import { SportCategory, SportLeague, Team } from '../types';

interface AllSportsResponse {
  sports?: SportCategory[] | null;
}

interface AllLeaguesResponse {
  leagues?: SportLeague[] | null;
}

interface TeamsResponse {
  teams?: Team[] | null;
}

interface LeaguesLookupResponse {
  leagues?: SportLeague[] | null;
}

/**
 * Normalizes team fields between legacy and current TheSportsDB v1 payloads
 * so badges, banners, logos, alternate names, and locations always resolve.
 */
export const normalizeTeam = (raw: Team): Team => ({
  ...raw,
  strBadge: raw.strBadge || raw.strTeamBadge,
  strTeamBadge: raw.strTeamBadge || raw.strBadge,
  strLogo: raw.strLogo || raw.strTeamLogo,
  strTeamLogo: raw.strTeamLogo || raw.strLogo,
  strBanner: raw.strBanner || raw.strTeamBanner,
  strTeamBanner: raw.strTeamBanner || raw.strBanner,
  strFanart1: raw.strFanart1 || raw.strTeamFanart1,
  strTeamFanart1: raw.strTeamFanart1 || raw.strFanart1,
  strEquipment: raw.strEquipment || raw.strTeamJersey,
  strTeamJersey: raw.strTeamJersey || raw.strEquipment,
  strAlternate: raw.strAlternate || raw.strTeamAlternate,
  strStadiumLocation: raw.strStadiumLocation || raw.strLocation,
});

const normalizeTeamList = (response?: TeamsResponse | null): Team[] => {
  if (!response || !Array.isArray(response.teams)) {
    return [];
  }
  return response.teams.map(normalizeTeam);
};

export const sportsApi = createApi({
  reducerPath: 'sportsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: API_CONFIG.THE_SPORTS_DB_BASE_URL,
    timeout: API_CONFIG.REQUEST_TIMEOUT_MS,
  }),
  keepUnusedDataFor: 300,
  tagTypes: ['Sports', 'Teams', 'TeamDetails'],
  endpoints: (builder) => ({
    getSportsCategories: builder.query<SportCategory[], void>({
      query: () => '/all_sports.php',
      transformResponse: (response?: AllSportsResponse | null) =>
        Array.isArray(response?.sports) ? response.sports : [],
      providesTags: ['Sports'],
    }),

    getAllLeagues: builder.query<SportLeague[], void>({
      query: () => '/all_leagues.php',
      transformResponse: (response?: AllLeaguesResponse | null) =>
        Array.isArray(response?.leagues) ? response.leagues : [],
      providesTags: ['Sports'],
    }),

    getLeagueDetails: builder.query<SportLeague | null, string>({
      query: (idLeague) => `/lookupleague.php?id=${encodeURIComponent(idLeague)}`,
      transformResponse: (response?: LeaguesLookupResponse | null) =>
        Array.isArray(response?.leagues) && response.leagues.length > 0
          ? response.leagues[0]
          : null,
    }),

    getTeamsByLeague: builder.query<Team[], string>({
      query: (leagueName) =>
        `/search_all_teams.php?l=${encodeURIComponent(leagueName)}`,
      transformResponse: normalizeTeamList,
      providesTags: (result, error, league) => [{ type: 'Teams', id: league }],
    }),

    searchTeams: builder.query<Team[], string>({
      query: (query) => `/searchteams.php?t=${encodeURIComponent(query)}`,
      transformResponse: normalizeTeamList,
    }),

    getTeamDetails: builder.query<Team | null, string>({
      query: (idTeam) => `/lookupteam.php?id=${encodeURIComponent(idTeam)}`,
      transformResponse: (response?: TeamsResponse | null) => {
        const list = normalizeTeamList(response);
        return list.length > 0 ? list[0] : null;
      },
      providesTags: (result, error, id) => [{ type: 'TeamDetails', id }],
    }),
  }),
});

export const {
  useGetSportsCategoriesQuery,
  useGetAllLeaguesQuery,
  useGetLeagueDetailsQuery,
  useGetTeamsByLeagueQuery,
  useLazySearchTeamsQuery,
  useGetTeamDetailsQuery,
} = sportsApi;
