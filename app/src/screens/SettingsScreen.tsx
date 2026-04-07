import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Globe,
  Monitor,
  Timer,
  Calendar,
  Database,
  Cloud,
  Minus,
  Plus,
  LogOut,
  Upload,
} from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Colors, FontFamily, Spacing, BorderRadius } from '../constants/theme';

function SectionHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <View style={styles.sectionHeader}>
      {icon}
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

function SettingCard({ children }: { children: React.ReactNode }) {
  return <View style={styles.settingCard}>{children}</View>;
}

function SettingRow({
  label,
  sublabel,
  right,
}: {
  label: string;
  sublabel?: string;
  right: React.ReactNode;
}) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingRowLeft}>
        <Text style={styles.settingLabel}>{label}</Text>
        {sublabel ? <Text style={styles.settingSubLabel}>{sublabel}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function SettingsScreen() {
  const { settings, updateSettings, importFromCSV, syncToCloud } = useApp();
  const { user, signOut } = useAuth();
  const [importing, setImporting] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const handleImportCSV = async () => {
    setImporting(true);
    try {
      const { imported, errors } = await importFromCSV();
      Alert.alert(
        'IMPORT COMPLETE',
        `${imported} sessions imported.${errors > 0 ? `\n${errors} rows skipped due to errors.` : ''}`,
        [{ text: 'OK' }]
      );
    } catch (e: any) {
      Alert.alert('Import Error', e.message ?? 'Failed to import CSV.');
    } finally {
      setImporting(false);
    }
  };

  const handleCloudSync = async () => {
    if (!user) {
      Alert.alert('Sign In Required', 'Sign in to sync your data to the cloud.');
      return;
    }
    setSyncing(true);
    try {
      await syncToCloud(user.id);
      Alert.alert('SYNC COMPLETE', 'Your data has been backed up to Supabase.');
    } catch (e: any) {
      Alert.alert('Sync Error', e.message ?? 'Cloud sync failed.');
    } finally {
      setSyncing(false);
    }
  };

  const handleSignOut = () => {
    Alert.alert('SIGN OUT', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: signOut },
    ]);
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>COMMAND CENTER / SYSTEM CONFIG</Text>
        </View>

        <SectionHeader
          icon={<Globe size={14} color={Colors.primary} strokeWidth={1.5} />}
          title="LOCALIZATION"
        />
        <SettingCard>
          <View style={styles.unitToggleRow}>
            <TouchableOpacity
              style={[styles.unitBtn, settings.unit === 'metric' && styles.unitBtnActive]}
              onPress={() => updateSettings({ unit: 'metric' })}
            >
              <Text style={[styles.unitBtnText, settings.unit === 'metric' && styles.unitBtnTextActive]}>
                METRIC (KG)
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.unitBtn, settings.unit === 'imperial' && styles.unitBtnActive]}
              onPress={() => updateSettings({ unit: 'imperial' })}
            >
              <Text style={[styles.unitBtnText, settings.unit === 'imperial' && styles.unitBtnTextActive]}>
                IMPERIAL (LBS)
              </Text>
            </TouchableOpacity>
          </View>
        </SettingCard>

        <SectionHeader
          icon={<Monitor size={14} color={Colors.primary} strokeWidth={1.5} />}
          title="INTERFACE APPEARANCE"
        />
        <View style={styles.themeRow}>
          <TouchableOpacity
            style={[styles.themeCard, settings.theme === 'dark' && styles.themeCardActive]}
            onPress={() => updateSettings({ theme: 'dark' })}
          >
            <View style={styles.themeCardTop}>
              <Text style={[styles.themeCardLabel, settings.theme === 'dark' && styles.themeCardLabelActive]}>
                DARK MODE
              </Text>
              <Switch
                value={settings.theme === 'dark'}
                onValueChange={() => updateSettings({ theme: 'dark' })}
                trackColor={{ false: Colors.surfaceContainerHighest, true: Colors.primary }}
                thumbColor={settings.theme === 'dark' ? Colors.onPrimary : Colors.onSurfaceVariant}
              />
            </View>
            <Text style={styles.themeCardSub}>OBSIDIAN{'\n'}CANVAS</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.themeCard, styles.themeCardDim, settings.theme === 'light' && styles.themeCardActive]}
            onPress={() => updateSettings({ theme: 'light' })}
          >
            <View style={styles.themeCardTop}>
              <Text style={[styles.themeCardLabel, { color: Colors.onSurfaceMuted }]}>
                LIGHT MODE
              </Text>
              <Switch
                value={settings.theme === 'light'}
                onValueChange={() => updateSettings({ theme: 'light' })}
                trackColor={{ false: Colors.surfaceContainerHighest, true: Colors.primary }}
                thumbColor={settings.theme === 'light' ? Colors.onPrimary : Colors.onSurfaceVariant}
              />
            </View>
            <Text style={[styles.themeCardSub, { color: Colors.onSurfaceMuted }]}>
              CLINICAL {'&'} HITE
            </Text>
          </TouchableOpacity>
        </View>

        <SectionHeader
          icon={<Timer size={14} color={Colors.primary} strokeWidth={1.5} />}
          title="REST TIMER CONFIG"
        />
        <SettingCard>
          <SettingRow
            label="ENABLE GLOBAL TIMER"
            sublabel="AUTO-START BETWEEN SETS"
            right={
              <Switch
                value={settings.restTimerEnabled}
                onValueChange={(v) => updateSettings({ restTimerEnabled: v })}
                trackColor={{ false: Colors.surfaceContainerHighest, true: Colors.primary }}
                thumbColor={settings.restTimerEnabled ? Colors.onPrimary : Colors.onSurfaceVariant}
              />
            }
          />
          <View style={styles.rowDivider} />
          <SettingRow
            label="DEFAULT DURATION"
            sublabel="MANUAL OVERRIDE AVAILABLE IN-SET"
            right={
              <View style={styles.stepperMini}>
                <TouchableOpacity
                  style={styles.stepperMiniBtn}
                  onPress={() => updateSettings({ restTimer: Math.max(15, settings.restTimer - 15) })}
                >
                  <Minus size={14} color={Colors.primary} strokeWidth={2.5} />
                </TouchableOpacity>
                <Text style={styles.stepperMiniVal}>{settings.restTimer}S</Text>
                <TouchableOpacity
                  style={styles.stepperMiniBtn}
                  onPress={() => updateSettings({ restTimer: Math.min(600, settings.restTimer + 15) })}
                >
                  <Plus size={14} color={Colors.primary} strokeWidth={2.5} />
                </TouchableOpacity>
              </View>
            }
          />
        </SettingCard>

        <SectionHeader
          icon={<Database size={14} color={Colors.primary} strokeWidth={1.5} />}
          title="WEIGHT CONFIG"
        />
        <SettingCard>
          <SettingRow
            label="WEIGHT INCREMENT"
            sublabel="STEP SIZE FOR WEIGHT ADJUSTMENT"
            right={
              <View style={styles.stepperMini}>
                <TouchableOpacity
                  style={styles.stepperMiniBtn}
                  onPress={() => updateSettings({ weightIncrement: Math.max(0.5, settings.weightIncrement - 0.5) })}
                >
                  <Minus size={14} color={Colors.primary} strokeWidth={2.5} />
                </TouchableOpacity>
                <Text style={styles.stepperMiniVal}>{settings.weightIncrement} {settings.unit === 'metric' ? 'KG' : 'LBS'}</Text>
                <TouchableOpacity
                  style={styles.stepperMiniBtn}
                  onPress={() => updateSettings({ weightIncrement: Math.min(10, settings.weightIncrement + 0.5) })}
                >
                  <Plus size={14} color={Colors.primary} strokeWidth={2.5} />
                </TouchableOpacity>
              </View>
            }
          />
        </SettingCard>

        <SectionHeader
          icon={<Calendar size={14} color={Colors.primary} strokeWidth={1.5} />}
          title="CALENDAR CONFIG"
        />
        <SettingCard>
          <SettingRow
            label="WEEK START"
            sublabel="ADJUST HEATMAP PROJECTION"
            right={
              <TouchableOpacity
                style={styles.selectBtn}
                onPress={() =>
                  updateSettings({
                    startOfWeek: settings.startOfWeek === 'Monday' ? 'Sunday' : 'Monday',
                  })
                }
              >
                <Text style={styles.selectBtnText}>{settings.startOfWeek.toUpperCase()}</Text>
                <Text style={styles.selectBtnArrow}>›</Text>
              </TouchableOpacity>
            }
          />
        </SettingCard>

        <SectionHeader
          icon={<Database size={14} color={Colors.primary} strokeWidth={1.5} />}
          title="DATA PORTABILITY"
        />

        <View style={styles.dataCard}>
          <View style={styles.dataCardHeader}>
            <Upload size={22} color={Colors.onSurfaceVariant} strokeWidth={1.5} />
            <Text style={styles.dataCardBadge}>CSV FORMAT</Text>
          </View>
          <Text style={styles.dataCardTitle}>IMPORT FROM CSV</Text>
          <Text style={styles.dataCardBody}>
            Import workout history from a CSV file. Format: date, exercise_name, set, weight, reps, distance, time.
          </Text>
          <TouchableOpacity
            style={[styles.actionBtn, importing && styles.actionBtnDisabled]}
            onPress={handleImportCSV}
            disabled={importing}
          >
            {importing
              ? <ActivityIndicator color={Colors.onPrimary} size="small" />
              : <Text style={styles.actionBtnText}>IMPORT CSV FILE</Text>
            }
          </TouchableOpacity>
        </View>

        <View style={[styles.dataCard, styles.dataCardSync]}>
          <View style={styles.dataCardHeader}>
            <Cloud size={22} color={Colors.onSurfaceVariant} strokeWidth={1.5} />
            <View style={styles.syncBadge}>
              <View style={[styles.syncDot, { backgroundColor: user ? Colors.primary : Colors.onSurfaceMuted }]} />
              <Text style={[styles.syncBadgeText, { color: user ? Colors.primary : Colors.onSurfaceMuted }]}>
                {user ? 'CONNECTED' : 'OFFLINE'}
              </Text>
            </View>
          </View>
          <View style={styles.supabaseRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.dataCardTitle}>SUPABASE SYNC</Text>
              <Text style={styles.dataCardBody} numberOfLines={1}>
                {user ? user.email : 'Sign in to enable cloud backup'}
              </Text>
            </View>
            <Switch
              value={settings.autoSync}
              onValueChange={(v) => updateSettings({ autoSync: v })}
              trackColor={{ false: Colors.surfaceContainerHighest, true: Colors.primary }}
              thumbColor={settings.autoSync ? Colors.onPrimary : Colors.onSurfaceVariant}
            />
          </View>
          <TouchableOpacity
            style={[styles.actionBtn, syncing && styles.actionBtnDisabled]}
            onPress={handleCloudSync}
            disabled={syncing}
          >
            {syncing
              ? <ActivityIndicator color={Colors.onPrimary} size="small" />
              : <Text style={styles.actionBtnText}>SYNC TO CLOUD NOW</Text>
            }
          </TouchableOpacity>
        </View>

        {user && (
          <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut}>
            <LogOut size={14} color={Colors.error} strokeWidth={2} />
            <Text style={styles.signOutText}>SIGN OUT</Text>
          </TouchableOpacity>
        )}

        <View style={styles.footerInfo}>
          <Text style={styles.footerVersion}>GRIT CORE ENGINE V4.0.2-STABLE</Text>
          <View style={styles.footerLinks}>
            <Text style={styles.footerLink}>PRIVACY</Text>
            <Text style={styles.footerLinkDot}>·</Text>
            <Text style={styles.footerLink}>TERMS</Text>
            <Text style={styles.footerLinkDot}>·</Text>
            <Text style={styles.footerLink}>API DOCS</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: { flex: 1 },
  content: {
    padding: Spacing.md,
    gap: Spacing.md,
    paddingBottom: 100,
  },
  header: {
    marginBottom: 4,
  },
  title: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 36,
    color: Colors.onBackground,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    letterSpacing: 1,
    color: Colors.onSurfaceVariant,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  sectionTitle: {
    fontFamily: FontFamily.interMedium,
    fontSize: 11,
    letterSpacing: 1,
    color: Colors.onSurfaceVariant,
  },
  settingCard: {
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  unitToggleRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  unitBtn: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: Colors.surfaceContainerHighest,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  unitBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  unitBtnText: {
    fontFamily: FontFamily.spaceGroteskSemiBold,
    fontSize: 12,
    letterSpacing: 0.5,
    color: Colors.onSurfaceVariant,
  },
  unitBtnTextActive: {
    color: Colors.onPrimary,
  },
  themeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  themeCard: {
    flex: 1,
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  themeCardActive: {
    borderColor: Colors.primary,
  },
  themeCardDim: {
    opacity: 0.6,
  },
  themeCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  themeCardLabel: {
    fontFamily: FontFamily.spaceGroteskSemiBold,
    fontSize: 12,
    letterSpacing: 0.3,
    color: Colors.onBackground,
  },
  themeCardLabelActive: {
    color: Colors.onBackground,
  },
  themeCardSub: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    color: Colors.onSurfaceVariant,
    letterSpacing: 0.3,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.md,
  },
  settingRowLeft: {
    flex: 1,
    gap: 2,
  },
  settingLabel: {
    fontFamily: FontFamily.spaceGroteskSemiBold,
    fontSize: 13,
    color: Colors.onBackground,
    letterSpacing: 0.2,
  },
  settingSubLabel: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    letterSpacing: 0.3,
    color: Colors.onSurfaceVariant,
  },
  rowDivider: {
    height: 1,
    backgroundColor: Colors.outline,
  },
  stepperMini: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.md,
    padding: 6,
  },
  stepperMiniBtn: {
    width: 30,
    height: 30,
    backgroundColor: Colors.surfaceContainerHighest,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperMiniVal: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 15,
    color: Colors.onBackground,
    minWidth: 50,
    textAlign: 'center',
  },
  selectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surfaceContainerHighest,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  selectBtnText: {
    fontFamily: FontFamily.spaceGroteskSemiBold,
    fontSize: 12,
    letterSpacing: 0.3,
    color: Colors.onBackground,
  },
  selectBtnArrow: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 16,
    color: Colors.onSurfaceVariant,
  },
  dataCard: {
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  dataCardSync: {
    borderWidth: 1,
    borderColor: 'rgba(209,252,0,0.2)',
  },
  dataCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dataCardBadge: {
    fontFamily: FontFamily.interMedium,
    fontSize: 9,
    letterSpacing: 0.5,
    color: Colors.onSurfaceVariant,
  },
  syncBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  syncDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
  },
  syncBadgeText: {
    fontFamily: FontFamily.interMedium,
    fontSize: 9,
    letterSpacing: 0.5,
    color: Colors.primary,
  },
  dataCardTitle: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 16,
    color: Colors.onBackground,
    letterSpacing: 0.2,
  },
  dataCardBody: {
    fontFamily: FontFamily.interRegular,
    fontSize: 12,
    color: Colors.onSurfaceVariant,
    lineHeight: 18,
  },
  supabaseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    padding: 13,
    alignItems: 'center',
    marginTop: 4,
  },
  actionBtnText: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 12,
    letterSpacing: 1,
    color: Colors.onPrimary,
  },
  actionBtnDisabled: {
    opacity: 0.6,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.errorDim,
    borderRadius: BorderRadius.md,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,115,81,0.3)',
  },
  signOutText: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 12,
    letterSpacing: 1,
    color: Colors.error,
  },
  footerInfo: {
    alignItems: 'center',
    gap: 6,
    paddingTop: Spacing.md,
  },
  footerVersion: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    letterSpacing: 0.5,
    color: Colors.onSurfaceMuted,
  },
  footerLinks: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  footerLink: {
    fontFamily: FontFamily.interMedium,
    fontSize: 9,
    letterSpacing: 0.5,
    color: Colors.onSurfaceMuted,
  },
  footerLinkDot: {
    color: Colors.onSurfaceMuted,
    fontSize: 10,
  },
});
