import { Platform } from 'react-native';

const DEFAULT_URL = Platform.OS === 'android' ? 'http://10.0.2.2:8080' : 'http://localhost:8080';

const configuredUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

export const apiOrigin = (configuredUrl || DEFAULT_URL).replace(/\/+$/, '');
export const apiBaseUrl = `${apiOrigin}/api/v1`;
