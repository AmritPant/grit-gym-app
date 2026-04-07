import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ExpoCrypto from 'expo-crypto';

// Polyfill WebCrypto so Supabase PKCE can use SHA-256 (not plain fallback)
if (typeof global.crypto === 'undefined') {
  (global as any).crypto = {
    getRandomValues: (arr: Uint8Array) => {
      const bytes = ExpoCrypto.getRandomBytes(arr.length);
      arr.set(bytes);
      return arr;
    },
    subtle: {
      digest: async (algorithm: string, data: ArrayBuffer) => {
        const hashAlgo = algorithm === 'SHA-256' ? ExpoCrypto.CryptoDigestAlgorithm.SHA256 : algorithm;
        const base64 = await ExpoCrypto.digestStringAsync(
          hashAlgo as ExpoCrypto.CryptoDigestAlgorithm,
          String.fromCharCode(...new Uint8Array(data)),
          { encoding: ExpoCrypto.CryptoEncoding.BASE64 }
        );
        // Convert base64 to ArrayBuffer
        const binary = atob(base64);
        const buf = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) buf[i] = binary.charCodeAt(i);
        return buf.buffer;
      },
    },
  };
}

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    flowType: 'pkce',
  },
});

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
