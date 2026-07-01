import React from 'react';
import { StyleSheet, View, Text, ScrollView } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { colors, radii, shadows } from '../theme';

export function HealthScreen() {
  const trtCycles = useSelector((state: RootState) => state.trt.cycles);
  const protocols = useSelector((state: RootState) => state.protocol.protocols);
  const doseLogs = useSelector((state: RootState) => state.protocol.doseLogs);

  const activeCycle = trtCycles.find(c => c.isActive);
  const activeProtocols = protocols.filter(protocol => protocol.isActive);
  const takenProtocolDoses = doseLogs.filter(log => log.status === 'taken').length;
  const skippedProtocolDoses = doseLogs.filter(log => log.status === 'skipped').length;
  const adherence = doseLogs.length ? Math.round((takenProtocolDoses / doseLogs.length) * 100) : 0;
  const injectionLogs = doseLogs.filter(log => log.injectionSite && log.injectionSite !== 'N/A');
  const sideEffectLogs = doseLogs.filter(log => log.sideEffects.trim().length > 0);

  const protocolBreakdown = activeProtocols.map(protocol => {
    const logs = doseLogs.filter(log => log.protocolId === protocol.id);
    const taken = logs.filter(log => log.status === 'taken').length;
    return {
      ...protocol,
      logs: logs.length,
      adherence: logs.length ? Math.round((taken / logs.length) * 100) : 0,
    };
  });

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Insights</Text>
        <Text style={styles.subtitle}>Protocol adherence, exposure signals, and clinical review prompts.</Text>
      </View>

      <View style={styles.scoreCard}>
        <View>
          <Text style={styles.scoreLabel}>Adherence Score</Text>
          <Text style={styles.scoreValue}>{adherence}%</Text>
        </View>
        <View style={styles.scoreRing}>
          <MaterialIcons name="favorite" size={32} color={colors.cyan} />
        </View>
      </View>

      <View style={styles.metricGrid}>
        <View style={styles.metricCard}>
          <Text style={styles.metricValue}>{activeProtocols.length}</Text>
          <Text style={styles.metricLabel}>Active</Text>
        </View>
        <View style={styles.metricCard}>
          <Text style={styles.metricValue}>{takenProtocolDoses}</Text>
          <Text style={styles.metricLabel}>Taken</Text>
        </View>
        <View style={styles.metricCard}>
          <Text style={styles.metricValue}>{skippedProtocolDoses}</Text>
          <Text style={styles.metricLabel}>Skipped</Text>
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.cardIconRow}>
          <MaterialIcons name="stacked-line-chart" size={20} color={colors.blueBright} />
          <Text style={styles.cardTitle}>Protocol Breakdown</Text>
        </View>
        {protocolBreakdown.length > 0 ? (
          protocolBreakdown.map(protocol => (
            <View key={protocol.id} style={styles.protocolRow}>
              <View style={styles.protocolText}>
                <Text style={styles.protocolName}>{protocol.compound}</Text>
                <Text style={styles.protocolMeta}>{protocol.doseAmount} {protocol.doseUnit} / {protocol.frequency}</Text>
              </View>
              <View style={styles.protocolStat}>
                <Text style={styles.protocolStatValue}>{protocol.adherence}%</Text>
                <Text style={styles.protocolStatLabel}>{protocol.logs} logs</Text>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>Active protocol data will appear here.</Text>
        )}
      </View>

      <View style={styles.card}>
        <View style={styles.cardIconRow}>
          <MaterialIcons name="biotech" size={20} color={colors.teal} />
          <Text style={styles.cardTitle}>Exposure Review</Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabelLong}>Injection entries</Text>
          <Text style={styles.metricValueInline}>{injectionLogs.length}</Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabelLong}>Side effect notes</Text>
          <Text style={styles.metricValueInline}>{sideEffectLogs.length}</Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabelLong}>Total cycles</Text>
          <Text style={styles.metricValueInline}>{trtCycles.length}</Text>
        </View>
      </View>

      {activeCycle && (
        <View style={styles.card}>
          <View style={styles.cardIconRow}>
            <MaterialIcons name="event" size={20} color={colors.amber} />
            <Text style={styles.cardTitle}>Current Cycle</Text>
          </View>
          <View style={styles.metricRow}>
            <Text style={styles.metricLabelLong}>Started</Text>
            <Text style={styles.metricValueInline}>{activeCycle.startDate}</Text>
          </View>
          <View style={styles.metricRow}>
            <Text style={styles.metricLabelLong}>Days active</Text>
            <Text style={styles.metricValueInline}>
              {Math.floor((new Date().getTime() - new Date(activeCycle.startDate).getTime()) / (1000 * 60 * 60 * 24))}
            </Text>
          </View>
          <View style={styles.metricRow}>
            <Text style={styles.metricLabelLong}>Doses this cycle</Text>
            <Text style={styles.metricValueInline}>{activeCycle.doses.length}</Text>
          </View>
        </View>
      )}

      <View style={styles.card}>
        <View style={styles.cardIconRow}>
          <MaterialIcons name="verified" size={20} color={colors.green} />
          <Text style={styles.cardTitle}>Review Checklist</Text>
        </View>
        <Text style={styles.tipText}>Keep each protocol tied to a clear goal and start date.</Text>
        <Text style={styles.tipText}>Log skipped doses so adherence stays honest.</Text>
        <Text style={styles.tipText}>Rotate injection sites and record reactions.</Text>
        <Text style={styles.tipText}>Review labs, symptoms, and dosing changes with a qualified clinician.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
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
  emptyText: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  header: {
    marginBottom: 16,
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
    fontWeight: '800',
    marginTop: 4,
    textTransform: 'uppercase',
  },
  metricLabelLong: {
    color: colors.textMuted,
    fontSize: 13,
  },
  metricRow: {
    alignItems: 'center',
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 11,
  },
  metricValue: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '900',
  },
  metricValueInline: {
    color: colors.blueBright,
    fontSize: 15,
    fontWeight: '800',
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
  protocolRow: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: radii.control,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    padding: 12,
  },
  protocolStat: {
    alignItems: 'flex-end',
  },
  protocolStatLabel: {
    color: colors.textSubtle,
    fontSize: 11,
    marginTop: 2,
  },
  protocolStatValue: {
    color: colors.cyan,
    fontSize: 16,
    fontWeight: '900',
  },
  protocolText: {
    flex: 1,
    paddingRight: 10,
  },
  scoreCard: {
    ...shadows.card,
    alignItems: 'center',
    backgroundColor: colors.black,
    borderColor: colors.borderStrong,
    borderRadius: radii.card,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
    padding: 18,
  },
  scoreLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  scoreRing: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: 28,
    borderWidth: 1,
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
  scoreValue: {
    color: colors.text,
    fontSize: 44,
    fontWeight: '900',
    lineHeight: 50,
    marginTop: 4,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
  },
  tipText: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 8,
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '900',
  },
});
