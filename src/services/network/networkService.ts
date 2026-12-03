import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import { store } from '../../app/store';
import { setNetworkStatus } from '../../features/offline/offlineSlice';
import { sportsApi } from '../../features/sports/api/sportsApi';

let wasPreviouslyOffline = false;

const resolveIsOnline = (state: NetInfoState): boolean => {
  return Boolean(state.isConnected && state.isInternetReachable !== false);
};

/**
 * Initializes global network listener.
 * Detects online/offline transitions, updates Redux offline state,
 * and automatically triggers RTK Query data refetch when reconnecting.
 */
export const initNetworkListener = () => {
  NetInfo.fetch()
    .then((initialState) => {
      const isConnected = resolveIsOnline(initialState);
      wasPreviouslyOffline = !isConnected;
      store.dispatch(
        setNetworkStatus({
          isOnline: isConnected,
          isInternetReachable: initialState.isInternetReachable,
        })
      );
    })
    .catch(() => {
      // Keep default state if initial fetch fails
    });

  return NetInfo.addEventListener((state: NetInfoState) => {
    const isConnected = resolveIsOnline(state);

    store.dispatch(
      setNetworkStatus({
        isOnline: isConnected,
        isInternetReachable: state.isInternetReachable,
      })
    );

    // Automatic reconnection handler
    if (wasPreviouslyOffline && isConnected) {
      store.dispatch(sportsApi.util.invalidateTags(['Sports', 'Teams', 'TeamDetails']));
    }

    wasPreviouslyOffline = !isConnected;
  });
};

/**
 * Quick one-off check for internet reachability.
 */
export const checkCurrentNetworkStatus = async (): Promise<boolean> => {
  const state = await NetInfo.fetch();
  return resolveIsOnline(state);
};
