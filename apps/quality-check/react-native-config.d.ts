declare module 'react-native-config' {
    export interface NativeConfig {
        ENV: string
        BASE_API_URL: string
        BASE_API_MOCK: string
        DOCUMENTATION_URL: string
        OTA_SERVER_URL: string
        OTA_APP_ID: string
        OTA_CHANNEL: string
    }

    export const Config: NativeConfig
    export default Config
}