import Constants from 'expo-constants';

// API Configuration
// Uses environment variable in production, falls back to dev URL
export const API_URL = Constants.expoConfig?.extra?.apiUrl || 'https://3000-iz9e8tm5g0rhu3ydye6cv-6e8fbfed.manusvm.computer';

// OAuth Configuration
export const OAUTH_LOGIN_URL = `${API_URL}/api/oauth/login`;

// Colors matching web app
export const COLORS = {
  primary: '#E85D3F', // oklch(65% 0.18 35) converted to hex
  primaryLight: '#FF8B6D',
  primaryDark: '#C74428',
  secondary: '#6BB8B8', // oklch(75% 0.08 200) converted to hex
  secondaryLight: '#8DCECE',
  secondaryDark: '#4A9999',
  background: '#FFFFFF',
  surface: '#FFFFFF',
  text: '#2D2D2D',
  textSecondary: '#6B6B6B',
  border: '#E0E0E0',
  error: '#D32F2F',
  success: '#388E3C',
  warning: '#F57C00',
};

// App Configuration
export const APP_NAME = 'DishSwap';
export const APP_VERSION = '1.0.0';
