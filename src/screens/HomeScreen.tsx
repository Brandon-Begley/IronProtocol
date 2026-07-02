import React from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../redux/store';
import { colors, radii, shadows } from '../theme';
import { DoseLog, Protocol } from '../redux/protocolSlice';
import { dismissGuestAccountPrompt } from '../redux/userSlice';
import { getProtocolVialStatus } from '../utils/vial';
import type { HomeTabParamList, RootStackParamList } from '../navigation/RootNavigator';

type HomeScreenNavigationProp = BottomTabNavigationProp<HomeTabParamList, 'Home'>;
type RootNavigationProp = StackNavigationProp<RootStackParamList>;

export function HomeScreen() {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((state: RootState) => state.user);
  const trtCycles = useSelector((state: RootState) => state.trt.cycles);
  const protocols = useSelector((state: RootState) => state.protocol.protocols);
  const doseLogs = useSelector((state: RootState) => state.protocol.doseLogs);

  const activeCycle = trtCycles.find(c => c.isActive);
  const activeProtocols = protocols.filter(protocol => protocol.isActive);
  const takenDoses = doseLogs.filter(log => log.status === 'taken').length;
  const skippedDoses = doseLogs.filter(log => log.status === 'skipped').length;
  const adherence = doseLogs.length ? Math.round((takenDoses / doseLogs.length) * 100) : 0;
  const recentDoses = [...doseLogs]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);
  const greeting = user.isAuthenticated && user.name
    ? `Good to see you, ${user.name}`
    : 'Welcome to IronProtocol';
  const shouldShowGuestAccountPrompt = !user.isAuthenticated && !user.hasDismissedGuestAccountPrompt;
  const handleOpenAccount = () => {
    navigation.getParent<RootNavigationProp>()?.navigate('Login');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <View style={styles.heroTopline}>
          <View style={styles.statusPill}>
            <View style={styles.liveDot} />
            <Text style={styles.statusPillText}>{activeProtocols.length} active protocols</Text>
          </View>
          {user.isAuthenticated ? (
            <MaterialIcons name="bolt" size={24} color={colors.cyan} />
          ) : (
            <TouchableOpacity
              accessibilityLabel="Open account options"
              style={styles.accountButton}
              onPress={handleOpenAccount}
            >
              <MaterialIcons name="account-circle" size={22} color={colors.cyan} />
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.title}>{greeting}</Text>
        <Text style={styles.subtitle}>Dose adherence, protocol load, and recent activity in one focused view.</Text>
      </View>

      {shouldShowGuestAccountPrompt && (
        <View style={styles.accountPrompt}>
          <View style={styles.accountPromptTextBlock}>
            <Text style={styles.accountPromptTitle}>Save your progress</Text>
            <Text style={styles.accountPromptBody}>
              Create an account to help preserve your protocols and tracking history.
            </Text>
          </View>
          <View style={styles.accountPromptActions}>
            <TouchableOpacity style={styles.accountPromptPrimary} onPress={handleOpenAccount}>
              <Text style={styles.accountPromptPrimaryText}>Create Account</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.accountPromptSecondary}
              onPress={() => dispatch(dismissGuestAccountPrompt())}
            >
              <Text style={styles.accountPromptSecondaryText}>Not Now</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <View style={styles.metricGrid}>
        <View style={styles.metricCard}>
          <Text style={styles.metricValue}>{activeProtocols.length}</Text>
          <Text style={styles.metricLabel}>Active</Text>
        </View>
        <View style={styles.metricCard}>
          <Text style={styles.metricValue}>{doseLogs.length}</Text>
          <Text style={styles.metricLabel}>Dose Logs</Text>
        </View>
        <View style={styles.metricCard}>
          <Text style={styles.metricValue}>{adherence}%</Text>
          <Text style={styles.metricLabel}>Adherence</Text>
        </View>
      </View>

      {activeCycle && (
        <View style={styles.card}>
          <View style={styles.cardIconRow}>
            <MaterialIcons name="timeline" size={20} color={colors.blueBright} />
            <Text style={styles.cardTitle}>Active TRT Cycle</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Started</Text>
            <Text style={styles.detailValue}>{activeCycle.startDate}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Cycle doses</Text>
            <Text style={styles.detailValue}>{activeCycle.doses.length}</Text>
          </View>
        </View>
      )}

      <View style={styles.card}>
        <View style={styles.cardIconRow}>
          <MaterialIcons name="science" size={20} color={colors.teal} />
          <Text style={styles.cardTitle}>Vial Quick Glance</Text>
        </View>
        <Text style={styles.vialHelp}>Based on vial tracker values and taken dose logs.</Text>
        {activeProtocols.length > 0 ? (
          <View style={styles.vialGrid}>
            {activeProtocols.map(protocol => (
              <DashboardVialCard key={protocol.id} protocol={protocol} doseLogs={doseLogs} />
            ))}
          </View>
        ) : (
          <Text style={styles.emptyText}>No active protocols yet.</Text>
        )}
      </View>

      <View style={styles.card}>
        <View style={styles.cardIconRow}>
          <MaterialIcons name="local-hospital" size={20} color={colors.teal} />
          <Text style={styles.cardTitle}>Protocol Stack</Text>
        </View>
        {activeProtocols.length > 0 ? (
          activeProtocols.slice(0, 4).map(protocol => (
            <View key={protocol.id} style={styles.protocolItem}>
              <View style={styles.protocolAccent} />
              <View style={styles.protocolBody}>
                <Text style={styles.protocolName}>{protocol.compound}</Text>
                <Text style={styles.protocolMeta}>
                  {protocol.doseAmount} {protocol.doseUnit} / {protocol.frequency}
                </Text>
              </View>
              <Text style={styles.protocolRoute}>{protocol.route}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No active protocols yet.</Text>
        )}
      </View>

      <View style={styles.card}>
        <View style={styles.cardIconRow}>
          <MaterialIcons name="history" size={20} color={colors.amber} />
          <Text style={styles.cardTitle}>Recent Doses</Text>
        </View>
        {recentDoses.length > 0 ? (
          recentDoses.map(log => {
            const protocol = protocols.find(item => item.id === log.protocolId);
            return (
              <View key={log.id} style={styles.doseRow}>
                <View style={[styles.doseDot, log.status === 'skipped' && styles.doseDotSkipped]} />
                <View style={styles.doseBody}>
                  <Text style={styles.doseTitle}>{protocol?.compound ?? 'Unknown protocol'}</Text>
                  <Text style={styles.doseMeta}>
                    {log.date} / {log.amount} {log.unit}
                  </Text>
                </View>
                <Text style={[styles.doseStatus, log.status === 'skipped' && styles.doseStatusSkipped]}>
                  {log.status}
                </Text>
              </View>
            );
          })
        ) : (
          <Text style={styles.emptyText}>Dose history will appear after your first log.</Text>
        )}
      </View>

      <View style={styles.card}>
        <View style={styles.cardIconRow}>
          <MaterialIcons name="analytics" size={20} color={colors.cyan} />
          <Text style={styles.cardTitle}>Signal Summary</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Taken doses</Text>
          <Text style={styles.detailValue}>{takenDoses}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Skipped doses</Text>
          <Text style={styles.detailValue}>{skippedDoses}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Total cycles</Text>
          <Text style={styles.detailValue}>{trtCycles.length}</Text>
        </View>
      </View>
    </ScrollView>
  );
}

function DashboardVialCard({ protocol, doseLogs }: { protocol: Protocol; doseLogs: DoseLog[] }) {
  const vialStatus = getProtocolVialStatus(protocol, doseLogs);

  return (
    <View style={styles.vialCard}>
      <View style={styles.vialIllustration}>
        <View style={styles.vialCap} />
        <View style={styles.vialNeck} />
        <View style={styles.vialBody}>
          <View style={[styles.vialFill, { height: vialStatus ? `${vialStatus.fillPercent}%` : '0%' }]} />
          <View style={styles.vialShine} />
        </View>
      </View>
      <View style={styles.vialInfo}>
        <Text style={styles.vialName}>{protocol.compound}</Text>
        <Text style={styles.vialMeta}>
          {vialStatus ? `${vialStatus.injectionsLeft}/${vialStatus.totalInjections} left` : 'Add vial details'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  accountButton: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  accountPrompt: {
    ...shadows.card,
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.borderStrong,
    borderRadius: radii.card,
    borderWidth: 1,
    marginBottom: 14,
    padding: 14,
  },
  accountPromptActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  accountPromptBody: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },
  accountPromptPrimary: {
    alignItems: 'center',
    backgroundColor: colors.blue,
    borderRadius: radii.control,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  accountPromptPrimaryText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '900',
  },
  accountPromptSecondary: {
    alignItems: 'center',
    backgroundColor: colors.black,
    borderColor: colors.border,
    borderRadius: radii.control,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  accountPromptSecondaryText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '900',
  },
  accountPromptTextBlock: {
    flexShrink: 1,
  },
  accountPromptTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
  },
  card: {
    ...shadows.card,
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: 1,
    marginBottom: 14,
    padding: 16,
  },
  cardIconRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  container: {
    backgroundColor: colors.background,
    flex: 1,
  },
  content: {
    padding: 18,
    paddingBottom: 28,
    paddingTop: 26,
  },
  detailLabel: {
    color: colors.textMuted,
    fontSize: 13,
  },
  detailRow: {
    alignItems: 'center',
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  detailValue: {
    color: colors.blueBright,
    fontSize: 15,
    fontWeight: '800',
  },
  doseBody: {
    flex: 1,
  },
  doseDot: {
    backgroundColor: colors.green,
    borderRadius: 5,
    height: 10,
    marginRight: 10,
    width: 10,
  },
  doseDotSkipped: {
    backgroundColor: colors.amber,
  },
  doseMeta: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  doseRow: {
    alignItems: 'center',
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    paddingVertical: 11,
  },
  doseStatus: {
    color: colors.green,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  doseStatusSkipped: {
    color: colors.amber,
  },
  doseTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  hero: {
    backgroundColor: colors.black,
    borderColor: colors.borderStrong,
    borderRadius: radii.card,
    borderWidth: 1,
    marginBottom: 14,
    overflow: 'hidden',
    padding: 20,
  },
  heroTopline: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  liveDot: {
    backgroundColor: colors.green,
    borderRadius: 4,
    height: 8,
    width: 8,
  },
  metricCard: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: 1,
    flex: 1,
    paddingHorizontal: 10,
    paddingVertical: 14,
  },
  metricGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  metricLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
    textTransform: 'uppercase',
  },
  metricValue: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '900',
  },
  protocolAccent: {
    backgroundColor: colors.blueBright,
    borderRadius: 3,
    height: 34,
    marginRight: 10,
    width: 4,
  },
  protocolBody: {
    flex: 1,
  },
  protocolItem: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: radii.control,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 10,
    padding: 12,
  },
  protocolMeta: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 3,
  },
  protocolName: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  protocolRoute: {
    color: colors.cyan,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  vialCard: {
    alignItems: 'center',
    backgroundColor: colors.black,
    borderColor: colors.border,
    borderRadius: radii.control,
    borderWidth: 1,
    flexBasis: '48%',
    flexDirection: 'row',
    flexGrow: 1,
    gap: 10,
    minWidth: 150,
    padding: 10,
  },
  vialGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  vialHelp: {
    color: colors.textSubtle,
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 10,
  },
  vialInfo: {
    flex: 1,
  },
  vialBody: {
    backgroundColor: 'rgba(248,250,252,0.08)',
    borderColor: colors.borderStrong,
    borderRadius: 8,
    borderWidth: 1,
    height: 52,
    overflow: 'hidden',
    width: 34,
  },
  vialCap: {
    backgroundColor: colors.textMuted,
    borderRadius: 3,
    height: 8,
    marginBottom: 2,
    width: 30,
  },
  vialFill: {
    backgroundColor: colors.blueBright,
    bottom: 0,
    left: 0,
    opacity: 0.78,
    position: 'absolute',
    right: 0,
  },
  vialIllustration: {
    alignItems: 'center',
    width: 42,
  },
  vialMeta: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 3,
  },
  vialNeck: {
    backgroundColor: 'rgba(248,250,252,0.1)',
    borderColor: colors.borderStrong,
    borderTopWidth: 1,
    height: 6,
    width: 21,
  },
  vialName: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
  },
  vialShine: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 3,
    height: 38,
    left: 7,
    position: 'absolute',
    top: 7,
    width: 4,
  },
  statusPill: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: radii.pill,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  statusPillText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '900',
    lineHeight: 34,
  },
});
