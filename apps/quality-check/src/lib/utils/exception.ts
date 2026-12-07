import { storage } from '@/lib/storage/async-storage';
import { TOKEN_KEY } from '@/lib/variables/key';
import { setCrashlyticsUser } from '@/lib/utils/crash-reporting';

let navigationRef: any = null;

export const setNavigationRef = (ref: any) => {
  navigationRef = ref;
};

export const clearToken = async (): Promise<void> => {
  try {
    await storage.removeItem(TOKEN_KEY);
  } catch (error) {
    console.error('Error clearing token:', error);
  }
};

export const resetToLogin = (): void => {
  if (navigationRef) {
    navigationRef.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  }
};

export const logout = async (): Promise<void> => {
  try {
    setCrashlyticsUser(null);
    await clearToken();
    resetToLogin();
  } catch (error) {
    // console.log('Error logout: ', error);
  }
};

export const isTokenExpired = (error: any): boolean => {
  return error?.status === 401;
};

export function getErrorMessage(
  error: any,
  defaultErrorMessage?: string,
): string {
  let errorMessage =
    defaultErrorMessage || 'Terjadi kesalahan saat mengambil data';

  if (error?.data?.message) {
    errorMessage = error.data.message;
  } else if (error?.message) {
    errorMessage = JSON.stringify(error.message);
  } else if (error?.data) {
    const data = JSON.parse(error.data);
    if (data.message) {
      errorMessage = data.message;
    } else if (data.error) {
      errorMessage = data.error;
    }
  } else if (error.status === 'TIMEOUT_ERROR') {
    errorMessage = 'Request timeout';
  } else if (error?.error) {
    errorMessage = String(error.error);
  }

  return errorMessage;
}
