import { NavigatorScreenParams } from '@react-navigation/native';
import { Team } from '../features/sports/types';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type HomeStackParamList = {
  Home: undefined;
  TeamDetails: { teamId: string; teamName?: string; initialTeam?: Team };
};

export type FavouritesStackParamList = {
  Favourites: undefined;
  TeamDetails: { teamId: string; teamName?: string; initialTeam?: Team };
};

export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  FavouritesTab: NavigatorScreenParams<FavouritesStackParamList>;
  ProfileTab: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
};
