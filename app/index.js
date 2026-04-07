import 'expo-crypto'; // polyfill WebCrypto for Supabase PKCE before anything else
import { registerRootComponent } from 'expo';
import App from './App';

registerRootComponent(App);
