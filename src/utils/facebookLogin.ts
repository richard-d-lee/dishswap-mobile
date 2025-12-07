import { LoginManager, AccessToken } from 'react-native-fbsdk-next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../constants/config';

export const signInWithFacebook = async () => {
  try {
    // Attempt login with permissions
    const result = await LoginManager.logInWithPermissions(['public_profile', 'email']);

    if (result.isCancelled) {
      return { success: false, error: 'Login cancelled' };
    }

    // Get access token
    const data = await AccessToken.getCurrentAccessToken();

    if (!data) {
      return { success: false, error: 'Failed to get access token' };
    }

    // Send token to backend for verification and JWT generation
    const response = await fetch(`${API_URL}/api/auth/facebook/mobile`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        accessToken: data.accessToken,
      }),
    });

    const responseData = await response.json();

    if (!response.ok) {
      throw new Error(responseData.error || 'Facebook sign-in failed');
    }

    // Store tokens
    await AsyncStorage.setItem('accessToken', responseData.accessToken);
    await AsyncStorage.setItem('refreshToken', responseData.refreshToken);
    await AsyncStorage.setItem('user', JSON.stringify(responseData.user));

    return { success: true, user: responseData.user };
  } catch (error: any) {
    console.error('Facebook Sign-In Error:', error);
    return { success: false, error: error.message || 'Facebook sign-in failed' };
  }
};

export const signOutFacebook = async () => {
  try {
    await LoginManager.logOut();
  } catch (error) {
    console.error('Facebook Sign-Out Error:', error);
  }
};
