import { act, renderHook } from '@testing-library/react-native';
import { useLogin } from './use-login';
import { Keyboard } from 'react-native';
import {showNativeToast as showToast} from '@knitto/utils/show-native-toast';
import { storage } from '@/lib/storage/async-storage';

jest.spyOn(Keyboard, 'dismiss').mockImplementation(jest.fn());

jest.mock('react-native-config', () => ({
  __esModule: true,
  default: {
    ENV: 'test',
    BASE_API_URL: 'https://localhost/',
    BASE_API_MOCK: 'https://localhost/',
    DOCUMENTATION_URL: 'https://localhost/',
  },
}));

jest.mock('@/lib/storage/async-storage', () => ({
  storage: {
    setItem: jest.fn(),
    getItem: jest.fn(),
    removeItem: jest.fn(),
  },
}));

const mockLogin = jest.fn();
jest.mock('@/redux/api/login-api', () => ({
  useLoginMutation: () => [mockLogin, { isLoading: false }],
}));

const mockReset = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    reset: mockReset,
  }),

  useFocusEffect: (callback: () => void | (() => void)) => {
    const cleanup = callback();

    return cleanup;
  },
}));

jest.mock('@/lib/hooks/use-scan', () => ({
  useScan: () => ({
    scanResult: '',
    scanTrigger: 0,
  }),
}));

jest.mock('@knitto/utils/show-native-toast', () => ({
  showNativeToast: jest.fn(),
}));

jest.mock('@/lib/utils/crash-reporting', () => ({
  setCrashlyticsUser: jest.fn(),
  recordDomainFailure: jest.fn(),
}));

describe('useLogin hooks', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });
  test('should return correct initial state', async () => {
    const { result } = await renderHook(() => useLogin());

    expect(result.current.state.username).toBe('');
    expect(result.current.state.password).toBe('');
    expect(result.current.state.isLoading).toBeFalsy();
    expect(result.current.state.passwordInputRef).toBeDefined();
  });

  test('should update username and password correctly', async () => {
    const { result } = await renderHook(() => useLogin());

    await act(() => {
      result.current.func.setUsername('username');
      result.current.func.setPassword('secret');
    });

    expect(result.current.state.username).toBe('username');
    expect(result.current.state.password).toBe('secret');
  });

  test('should show toast when username and password are empty', async () => {
    const { result } = await renderHook(() => useLogin());

    await act(async () => {
      await result.current.func.handleLogin();
    });

    expect(Keyboard.dismiss).toHaveBeenCalled();
    expect(showToast).toHaveBeenCalledWith("username & password can't empty");
    expect(mockLogin).not.toHaveBeenCalled();
    expect(storage.setItem).not.toHaveBeenCalled();
    expect(mockReset).not.toHaveBeenCalled();
  });
});
