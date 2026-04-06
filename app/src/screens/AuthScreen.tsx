import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { Colors, FontFamily, Spacing, BorderRadius } from '../constants/theme';

export function AuthScreen() {
  const { signInWithEmail, signUpWithEmail, signInWithGoogle, resetPassword } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const handleEmailAuth = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please fill in all fields.');
      return;
    }
    setLoading(true);
    try {
      if (mode === 'signin') {
        await signInWithEmail(email.trim(), password);
      } else {
        await signUpWithEmail(email.trim(), password);
        Alert.alert('Check your email', 'A confirmation link has been sent to your inbox.');
      }
    } catch (e: any) {
      Alert.alert('Authentication Error', e.message ?? 'An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email address first.');
      return;
    }
    setLoading(true);
    try {
      await resetPassword(email.trim());
      Alert.alert('Password Reset', 'Check your email for password reset instructions.');
    } catch (e: any) {
      Alert.alert('Reset Error', e.message ?? 'An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (e: any) {
      Alert.alert('Google Sign In Error', e.message ?? 'An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.kav}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.brandBlock}>
            <Text style={styles.logo}>GRIT</Text>
          </View>

          <Text style={styles.headline}>START JOURNEY!</Text>
          <Text style={styles.sub}>AUTHENTICATE TO INITIALIZE TRACKING SESSION</Text>

          <View style={styles.form}>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>EMAIL</Text>
              <TextInput
                style={[styles.input, focusedField === 'email' && styles.inputFocused]}
                placeholder="ATHLETE@GRIT.COM"
                placeholderTextColor={Colors.onSurfaceMuted}
                value={email}
                onChangeText={setEmail}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField(null)}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>PASSWORD</Text>
              <TextInput
                style={[styles.input, focusedField === 'pass' && styles.inputFocused]}
                placeholder="••••••••••••"
                placeholderTextColor={Colors.onSurfaceMuted}
                value={password}
                onChangeText={setPassword}
                onFocus={() => setFocusedField('pass')}
                onBlur={() => setFocusedField(null)}
                secureTextEntry
              />
            </View>

            <TouchableOpacity
              style={[styles.primaryBtn, loading && styles.btnDisabled]}
              onPress={handleEmailAuth}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color={Colors.onPrimary} />
              ) : (
                <Text style={styles.primaryBtnText}>
                  {mode === 'signin' ? 'CONTINUE WITH EMAIL' : 'CREATE ACCOUNT'}
                </Text>
              )}
            </TouchableOpacity>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OR INTEGRATE</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              style={styles.socialBtn}
              onPress={handleGoogle}
              disabled={loading}
              activeOpacity={0.85}
            >
              <Text style={styles.googleG}>G</Text>
              <Text style={styles.socialBtnText}>Continue with Gmail</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.forgotBtn} onPress={handleForgotPassword} disabled={loading}>
              <Text style={styles.forgotText}>FORGOT PASSWORD</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
            </Text>
            <TouchableOpacity onPress={() => setMode(mode === 'signin' ? 'signup' : 'signin')}>
              <Text style={styles.footerLink}>
                {mode === 'signin' ? 'Sign Up' : 'Sign In'}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.systemId}>SYSTEM_ID: GRIT_LGN_04</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  kav: { flex: 1 },
  scroll: {
    flexGrow: 1,
    padding: Spacing.lg,
    paddingTop: Spacing.xl,
  },
  brandBlock: {
    marginBottom: Spacing.xl,
  },
  logo: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 28,
    color: Colors.primary,
    letterSpacing: 6,
  },
  headline: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 34,
    color: Colors.onBackground,
    letterSpacing: -0.5,
    lineHeight: 40,
    marginBottom: Spacing.sm,
  },
  sub: {
    fontFamily: FontFamily.interMedium,
    fontSize: 11,
    letterSpacing: 0.8,
    color: Colors.onSurfaceVariant,
    marginBottom: Spacing.xl,
    lineHeight: 18,
  },
  form: {
    gap: Spacing.md,
  },
  field: { gap: 6 },
  fieldLabel: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    letterSpacing: 1,
    color: Colors.onSurfaceVariant,
  },
  input: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontFamily: FontFamily.interMedium,
    fontSize: 14,
    letterSpacing: 0.5,
    color: Colors.onBackground,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  inputFocused: { borderColor: Colors.primary },
  primaryBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    padding: 16,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  btnDisabled: { opacity: 0.6 },
  primaryBtnText: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 13,
    letterSpacing: 1,
    color: Colors.onPrimary,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginVertical: Spacing.sm,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.outline },
  dividerText: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    letterSpacing: 0.8,
    color: Colors.onSurfaceVariant,
  },
  socialBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: BorderRadius.md,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  googleG: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 16,
    color: '#EA4335',
  },
  socialBtnText: {
    fontFamily: FontFamily.interMedium,
    fontSize: 14,
    color: Colors.onBackground,
  },
  forgotBtn: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  forgotText: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    letterSpacing: 1,
    color: Colors.onSurfaceVariant,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: Spacing.xl,
  },
  footerText: {
    fontFamily: FontFamily.interRegular,
    fontSize: 13,
    color: Colors.onSurfaceVariant,
  },
  footerLink: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 13,
    color: Colors.primary,
  },
  systemId: {
    fontFamily: FontFamily.interMedium,
    fontSize: 9,
    letterSpacing: 0.5,
    color: Colors.onSurfaceMuted,
    marginTop: Spacing.xl,
  },
});
