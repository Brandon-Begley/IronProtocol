import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useDispatch, useSelector } from 'react-redux';
import { colors, radii, shadows } from '../theme';
import { AppDispatch, RootState } from '../redux/store';
import {
  addProtocol,
  DoseRoute,
  DoseStatus,
  DoseUnit,
  logDose,
  Protocol,
  toggleProtocolStatus,
  updateProtocol,
} from '../redux/protocolSlice';
import { createId } from '../utils/id';
import { getProtocolVialStatus } from '../utils/vial';

const today = () => new Date().toISOString().split('T')[0];
const asNumber = (value: string) => Number(value.replace(',', '.'));
const clampPercent = (value: number) => `${Math.max(0, Math.min(100, value))}%`;

const routeOptions: DoseRoute[] = ['subcutaneous', 'intramuscular', 'oral', 'other'];
const unitOptions: DoseUnit[] = ['mg', 'IU', 'units'];

type PresetCategory = 'TRT' | 'Peptide' | 'GLP';

interface CompoundPreset {
  category: PresetCategory;
  name: string;
  unit: DoseUnit;
  dose: string;
  frequency: string;
  halfLife: string;
  route: DoseRoute;
  goal: string;
  vialStrengthMg: string;
  bacWaterMl: string;
  doseMg: string;
}

const compoundPresets: CompoundPreset[] = [
  { category: 'TRT', name: 'Testosterone Cypionate', unit: 'mg', dose: '100', frequency: '2x weekly', halfLife: '192', route: 'intramuscular', goal: 'TRT', vialStrengthMg: '200', bacWaterMl: '1', doseMg: '100' },
  { category: 'TRT', name: 'Testosterone Enanthate', unit: 'mg', dose: '125', frequency: 'weekly', halfLife: '108', route: 'intramuscular', goal: 'TRT', vialStrengthMg: '250', bacWaterMl: '1', doseMg: '125' },
  { category: 'TRT', name: 'Testosterone Propionate', unit: 'mg', dose: '50', frequency: 'every other day', halfLife: '48', route: 'intramuscular', goal: 'TRT', vialStrengthMg: '100', bacWaterMl: '1', doseMg: '50' },
  { category: 'TRT', name: 'HCG', unit: 'IU', dose: '500', frequency: '2x weekly', halfLife: '36', route: 'subcutaneous', goal: 'Support', vialStrengthMg: '5', bacWaterMl: '5', doseMg: '0.5' },
  { category: 'Peptide', name: 'BPC-157', unit: 'mg', dose: '0.25', frequency: 'daily', halfLife: '4', route: 'subcutaneous', goal: 'Recovery', vialStrengthMg: '5', bacWaterMl: '2', doseMg: '0.25' },
  { category: 'Peptide', name: 'TB-500', unit: 'mg', dose: '2', frequency: '2x weekly', halfLife: '120', route: 'subcutaneous', goal: 'Recovery', vialStrengthMg: '10', bacWaterMl: '2', doseMg: '2' },
  { category: 'Peptide', name: 'CJC-1295 / Ipamorelin', unit: 'mg', dose: '0.3', frequency: 'nightly', halfLife: '2', route: 'subcutaneous', goal: 'GH support', vialStrengthMg: '5', bacWaterMl: '2', doseMg: '0.3' },
  { category: 'Peptide', name: 'Tesamorelin', unit: 'mg', dose: '2', frequency: 'daily', halfLife: '1', route: 'subcutaneous', goal: 'Body composition', vialStrengthMg: '2', bacWaterMl: '1', doseMg: '2' },
  { category: 'Peptide', name: 'Sermorelin', unit: 'mg', dose: '0.3', frequency: 'nightly', halfLife: '1', route: 'subcutaneous', goal: 'GH support', vialStrengthMg: '5', bacWaterMl: '2', doseMg: '0.3' },
  { category: 'Peptide', name: 'GHK-Cu', unit: 'mg', dose: '2', frequency: 'daily', halfLife: '4', route: 'subcutaneous', goal: 'Skin and recovery', vialStrengthMg: '50', bacWaterMl: '5', doseMg: '2' },
  { category: 'Peptide', name: 'AOD-9604', unit: 'mg', dose: '0.3', frequency: 'daily', halfLife: '1', route: 'subcutaneous', goal: 'Metabolic support', vialStrengthMg: '5', bacWaterMl: '2', doseMg: '0.3' },
  { category: 'GLP', name: 'Semaglutide', unit: 'mg', dose: '0.25', frequency: 'weekly', halfLife: '168', route: 'subcutaneous', goal: 'Metabolic support', vialStrengthMg: '5', bacWaterMl: '2', doseMg: '0.25' },
  { category: 'GLP', name: 'Tirzepatide', unit: 'mg', dose: '2.5', frequency: 'weekly', halfLife: '120', route: 'subcutaneous', goal: 'Metabolic support', vialStrengthMg: '10', bacWaterMl: '2', doseMg: '2.5' },
  { category: 'GLP', name: 'Retatrutide', unit: 'mg', dose: '2', frequency: 'weekly', halfLife: '144', route: 'subcutaneous', goal: 'Metabolic support', vialStrengthMg: '10', bacWaterMl: '2', doseMg: '2' },
];

export function TRTScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { protocols, doseLogs } = useSelector((state: RootState) => state.protocol);

  const [showAddForm, setShowAddForm] = useState(false);
  const [showCompoundPicker, setShowCompoundPicker] = useState(false);
  const [category, setCategory] = useState<'All' | PresetCategory>('All');
  const [activeLogProtocolId, setActiveLogProtocolId] = useState<string | null>(null);
  const [editingProtocolId, setEditingProtocolId] = useState<string | null>(null);

  const [protocolForm, setProtocolForm] = useState(() => formFromPreset(compoundPresets[0]));
  const [doseForm, setDoseForm] = useState({
    date: today(),
    amount: compoundPresets[0].dose,
    unit: compoundPresets[0].unit,
    status: 'taken' as DoseStatus,
    injectionSite: 'Left abdomen',
    notes: '',
    sideEffects: '',
  });

  const activeProtocols = protocols.filter(protocol => protocol.isActive);
  const visiblePresets = category === 'All'
    ? compoundPresets
    : compoundPresets.filter(preset => preset.category === category);
  const sortedLogs = [...doseLogs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const activeLogProtocol = activeLogProtocolId
    ? protocols.find(protocol => protocol.id === activeLogProtocolId)
    : undefined;

  const applyPreset = (preset: CompoundPreset) => {
    setProtocolForm(formFromPreset(preset));
    setDoseForm(current => ({
      ...current,
      amount: preset.dose,
      unit: preset.unit,
      injectionSite: preset.route === 'oral' ? 'N/A' : 'Left abdomen',
    }));
    setShowCompoundPicker(false);
  };

  const handleSaveProtocol = () => {
    const doseAmount = asNumber(protocolForm.doseAmount);
    const doseMg = asNumber(protocolForm.doseMg);
    const vialStrengthMg = asNumber(protocolForm.vialStrengthMg);
    const bacWaterMl = asNumber(protocolForm.bacWaterMl);
    const halfLifeHours = asNumber(protocolForm.halfLifeHours);

    if (!protocolForm.compound.trim() || !doseAmount || !halfLifeHours) {
      Alert.alert('Protocol incomplete', 'Add a compound, dose, and half-life before saving.');
      return;
    }

    const existingProtocol = editingProtocolId
      ? protocols.find(protocol => protocol.id === editingProtocolId)
      : undefined;

    const protocol: Protocol = {
      id: editingProtocolId ?? createId('protocol'),
      compound: protocolForm.compound.trim(),
      goal: protocolForm.goal.trim(),
      doseAmount,
      doseUnit: protocolForm.doseUnit,
      doseMg: doseMg || undefined,
      vialStrengthMg: vialStrengthMg || undefined,
      bacWaterMl: bacWaterMl || undefined,
      route: protocolForm.route,
      frequency: protocolForm.frequency.trim(),
      halfLifeHours,
      startDate: protocolForm.startDate,
      reminderTime: protocolForm.reminderTime,
      isActive: existingProtocol?.isActive ?? true,
    };

    if (editingProtocolId) {
      dispatch(updateProtocol(protocol));
    } else {
      dispatch(addProtocol(protocol));
    }
    setEditingProtocolId(null);
    setShowAddForm(false);
  };

  const openAddForm = () => {
    setEditingProtocolId(null);
    setProtocolForm(formFromPreset(compoundPresets[0]));
    setShowCompoundPicker(false);
    setShowAddForm(true);
  };

  const openEditProtocol = (protocol: Protocol) => {
    setEditingProtocolId(protocol.id);
    setProtocolForm(formFromProtocol(protocol));
    setShowCompoundPicker(false);
    setShowAddForm(true);
  };

  const closeForm = () => {
    setEditingProtocolId(null);
    setShowCompoundPicker(false);
    setShowAddForm(false);
  };

  const openDoseLog = (protocol: Protocol) => {
    setActiveLogProtocolId(protocol.id);
    setDoseForm({
      date: today(),
      amount: String(protocol.doseAmount),
      unit: protocol.doseUnit,
      status: 'taken',
      injectionSite: protocol.route === 'oral' ? 'N/A' : 'Left abdomen',
      notes: '',
      sideEffects: '',
    });
  };

  const handleLogDose = () => {
    if (!activeLogProtocolId) return;

    const amount = asNumber(doseForm.amount);
    if (!amount) {
      Alert.alert('Dose incomplete', 'Enter a valid dose amount.');
      return;
    }

    dispatch(logDose({
      id: createId('dose'),
      protocolId: activeLogProtocolId,
      date: doseForm.date,
      amount,
      unit: doseForm.unit,
      status: doseForm.status,
      injectionSite: doseForm.injectionSite.trim(),
      notes: doseForm.notes.trim(),
      sideEffects: doseForm.sideEffects.trim(),
    }));
    setActiveLogProtocolId(null);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Protocols</Text>
          <Text style={styles.subtitle}>Track compounds, dose logs, and vial inventory.</Text>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={showAddForm ? closeForm : openAddForm}>
          <MaterialIcons name={showAddForm ? 'close' : 'add'} size={18} color={colors.text} />
          <Text style={styles.addButtonText}>{showAddForm ? 'Close' : 'Add'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeaderCompact}>
          <Text style={styles.cardTitle}>Vial Quick Glance</Text>
          <Text style={styles.cardMeta}>{activeProtocols.length} active</Text>
        </View>
        <Text style={styles.vialHelp}>Shots left = vial strength + BAC water + dose mg, minus taken dose logs.</Text>
        {activeProtocols.length > 0 ? (
          <View style={styles.vialGrid}>
            {activeProtocols.map(protocol => (
              <VialCard key={protocol.id} protocol={protocol} doseLogs={doseLogs} />
            ))}
          </View>
        ) : (
          <Text style={styles.emptyText}>Add a protocol with vial details to see inventory here.</Text>
        )}
      </View>

      {showAddForm && (
        <View style={styles.card}>
          <View style={styles.cardHeaderCompact}>
            <Text style={styles.cardTitle}>{editingProtocolId ? 'Edit Protocol' : 'Add Protocol'}</Text>
            <Text style={styles.cardMeta}>Preset or custom</Text>
          </View>

          <TouchableOpacity style={styles.dropdownButton} onPress={() => setShowCompoundPicker(current => !current)}>
            <View>
              <Text style={styles.dropdownLabel}>Compound</Text>
              <Text style={styles.dropdownValue}>{protocolForm.compound}</Text>
            </View>
            <MaterialIcons name={showCompoundPicker ? 'expand-less' : 'expand-more'} size={22} color={colors.cyan} />
          </TouchableOpacity>

          {showCompoundPicker && (
            <View style={styles.pickerPanel}>
              <View style={styles.categoryRow}>
                {(['All', 'TRT', 'Peptide', 'GLP'] as const).map(item => (
                  <TouchableOpacity
                    key={item}
                    style={[styles.categoryChip, category === item && styles.categoryChipActive]}
                    onPress={() => setCategory(item)}
                  >
                    <Text style={[styles.categoryText, category === item && styles.categoryTextActive]}>{item}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              {visiblePresets.map(preset => (
                <TouchableOpacity key={preset.name} style={styles.pickerOption} onPress={() => applyPreset(preset)}>
                  <Text style={styles.pickerOptionName}>{preset.name}</Text>
                  <Text style={styles.pickerOptionMeta}>{preset.dose} {preset.unit} / {preset.frequency}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.rowInput]}
              placeholder="Dose"
              placeholderTextColor={colors.textSubtle}
              value={protocolForm.doseAmount}
              onChangeText={(doseAmount) => setProtocolForm({ ...protocolForm, doseAmount })}
              keyboardType="decimal-pad"
            />
            <View style={styles.rowInput}>
              <Text style={styles.label}>Unit</Text>
              <View style={styles.miniChipRow}>
                {unitOptions.map(unit => (
                  <TouchableOpacity
                    key={unit}
                    style={[styles.miniChip, protocolForm.doseUnit === unit && styles.miniChipActive]}
                    onPress={() => setProtocolForm({ ...protocolForm, doseUnit: unit })}
                  >
                    <Text style={[styles.miniChipText, protocolForm.doseUnit === unit && styles.miniChipTextActive]}>{unit}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.rowInput]}
              placeholder="Frequency"
              placeholderTextColor={colors.textSubtle}
              value={protocolForm.frequency}
              onChangeText={(frequency) => setProtocolForm({ ...protocolForm, frequency })}
            />
            <TextInput
              style={[styles.input, styles.rowInput]}
              placeholder="Goal"
              placeholderTextColor={colors.textSubtle}
              value={protocolForm.goal}
              onChangeText={(goal) => setProtocolForm({ ...protocolForm, goal })}
            />
          </View>
          <Text style={styles.label}>Route</Text>
          <View style={styles.miniChipRow}>
            {routeOptions.map(route => (
              <TouchableOpacity
                key={route}
                style={[styles.miniChip, protocolForm.route === route && styles.miniChipActive]}
                onPress={() => setProtocolForm({ ...protocolForm, route })}
              >
                <Text style={[styles.miniChipText, protocolForm.route === route && styles.miniChipTextActive]}>{route}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.rowInput]}
              placeholder="Half-life hours"
              placeholderTextColor={colors.textSubtle}
              value={protocolForm.halfLifeHours}
              onChangeText={(halfLifeHours) => setProtocolForm({ ...protocolForm, halfLifeHours })}
              keyboardType="decimal-pad"
            />
            <TextInput
              style={[styles.input, styles.rowInput]}
              placeholder="Reminder"
              placeholderTextColor={colors.textSubtle}
              value={protocolForm.reminderTime}
              onChangeText={(reminderTime) => setProtocolForm({ ...protocolForm, reminderTime })}
            />
          </View>

          <View style={styles.vialSetup}>
            <Text style={styles.sectionTitle}>Vial Tracker</Text>
            <View style={styles.row}>
              <TextInput
                style={[styles.input, styles.rowInput]}
                placeholder="Vial strength mg"
                placeholderTextColor={colors.textSubtle}
                value={protocolForm.vialStrengthMg}
                onChangeText={(vialStrengthMg) => setProtocolForm({ ...protocolForm, vialStrengthMg })}
                keyboardType="decimal-pad"
              />
              <TextInput
                style={[styles.input, styles.rowInput]}
                placeholder="BAC water mL"
                placeholderTextColor={colors.textSubtle}
                value={protocolForm.bacWaterMl}
                onChangeText={(bacWaterMl) => setProtocolForm({ ...protocolForm, bacWaterMl })}
                keyboardType="decimal-pad"
              />
            </View>
            <TextInput
              style={styles.input}
              placeholder="Dose used for vial math (mg)"
              placeholderTextColor={colors.textSubtle}
              value={protocolForm.doseMg}
              onChangeText={(doseMg) => setProtocolForm({ ...protocolForm, doseMg })}
              keyboardType="decimal-pad"
            />
          </View>

          <TouchableOpacity style={styles.primaryButton} onPress={handleSaveProtocol}>
            <MaterialIcons name="save" size={18} color={colors.text} />
            <Text style={styles.primaryButtonText}>{editingProtocolId ? 'Save Changes' : 'Save Protocol'}</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.card}>
        <View style={styles.cardHeaderCompact}>
          <Text style={styles.cardTitle}>Active Protocols</Text>
          <Text style={styles.cardMeta}>{protocols.length} saved</Text>
        </View>
        {activeProtocols.length > 0 ? (
          activeProtocols.map(protocol => (
            <View key={protocol.id} style={styles.protocolCard}>
              <View style={styles.protocolHeader}>
                <View style={styles.protocolTitleBlock}>
                  <Text style={styles.protocolName}>{protocol.compound}</Text>
                  <Text style={styles.protocolGoal}>{protocol.goal || 'No goal set'}</Text>
                </View>
                <View style={styles.protocolActions}>
                  <TouchableOpacity onPress={() => openEditProtocol(protocol)}>
                    <Text style={styles.editText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => dispatch(toggleProtocolStatus(protocol.id))}>
                    <Text style={styles.pauseText}>Pause</Text>
                  </TouchableOpacity>
                </View>
              </View>
              <View style={styles.protocolGrid}>
                <Text style={styles.protocolDetail}>{protocol.doseAmount} {protocol.doseUnit}</Text>
                <Text style={styles.protocolDetail}>{protocol.frequency}</Text>
                <Text style={styles.protocolDetail}>{protocol.route}</Text>
                <Text style={styles.protocolDetail}>{protocol.halfLifeHours}h half-life</Text>
              </View>
              <TouchableOpacity style={styles.secondaryButton} onPress={() => openDoseLog(protocol)}>
                <MaterialIcons name="add-task" size={17} color={colors.text} />
                <Text style={styles.secondaryButtonText}>Log Dose</Text>
              </TouchableOpacity>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>Saved protocols will appear here after you add one.</Text>
        )}
      </View>

      {activeLogProtocolId && activeLogProtocol && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Log Dose</Text>
          <Text style={styles.cardMeta}>{activeLogProtocol.compound}</Text>
          <TextInput
            style={styles.input}
            placeholder="Date"
            placeholderTextColor={colors.textSubtle}
            value={doseForm.date}
            onChangeText={(date) => setDoseForm({ ...doseForm, date })}
          />
          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.rowInput]}
              placeholder="Amount"
              placeholderTextColor={colors.textSubtle}
              value={doseForm.amount}
              onChangeText={(amount) => setDoseForm({ ...doseForm, amount })}
              keyboardType="decimal-pad"
            />
            <TextInput
              style={[styles.input, styles.rowInput]}
              placeholder="Unit"
              placeholderTextColor={colors.textSubtle}
              value={doseForm.unit}
              onChangeText={(unit) => setDoseForm({ ...doseForm, unit: unit as DoseUnit })}
            />
          </View>
          <View style={styles.miniChipRow}>
            {(['taken', 'skipped'] as DoseStatus[]).map(status => (
              <TouchableOpacity
                key={status}
                style={[styles.miniChip, doseForm.status === status && styles.miniChipActive]}
                onPress={() => setDoseForm({ ...doseForm, status })}
              >
                <Text style={[styles.miniChipText, doseForm.status === status && styles.miniChipTextActive]}>{status}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TextInput
            style={styles.input}
            placeholder="Injection site"
            placeholderTextColor={colors.textSubtle}
            value={doseForm.injectionSite}
            onChangeText={(injectionSite) => setDoseForm({ ...doseForm, injectionSite })}
          />
          <TextInput
            style={[styles.input, styles.notesInput]}
            placeholder="Notes"
            placeholderTextColor={colors.textSubtle}
            value={doseForm.notes}
            onChangeText={(notes) => setDoseForm({ ...doseForm, notes })}
            multiline
          />
          <View style={styles.formButtons}>
            <TouchableOpacity style={[styles.secondaryButton, styles.flexButton]} onPress={() => setActiveLogProtocolId(null)}>
              <Text style={styles.secondaryButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.primaryButton, styles.flexButton]} onPress={handleLogDose}>
              <Text style={styles.primaryButtonText}>Save Dose</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Recent Dose Timeline</Text>
        {sortedLogs.length > 0 ? (
          sortedLogs.slice(0, 5).map(log => (
            <View key={log.id} style={styles.timelineItem}>
              <View style={[styles.statusDot, log.status === 'skipped' && styles.statusDotSkipped]} />
              <View style={styles.timelineContent}>
                <Text style={styles.timelineTitle}>{protocols.find(protocol => protocol.id === log.protocolId)?.compound ?? 'Unknown protocol'}</Text>
                <Text style={styles.timelineMeta}>{log.date} / {log.amount} {log.unit} / {log.status}</Text>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>Dose logs will appear here after you save them.</Text>
        )}
      </View>
    </ScrollView>
  );
}

function formFromPreset(preset: CompoundPreset) {
  return {
    compound: preset.name,
    goal: preset.goal,
    doseAmount: preset.dose,
    doseUnit: preset.unit,
    route: preset.route,
    frequency: preset.frequency,
    halfLifeHours: preset.halfLife,
    startDate: today(),
    reminderTime: '08:00',
    vialStrengthMg: preset.vialStrengthMg,
    bacWaterMl: preset.bacWaterMl,
    doseMg: preset.doseMg,
  };
}

function formFromProtocol(protocol: Protocol) {
  return {
    compound: protocol.compound,
    goal: protocol.goal,
    doseAmount: String(protocol.doseAmount),
    doseUnit: protocol.doseUnit,
    route: protocol.route,
    frequency: protocol.frequency,
    halfLifeHours: String(protocol.halfLifeHours),
    startDate: protocol.startDate,
    reminderTime: protocol.reminderTime,
    vialStrengthMg: protocol.vialStrengthMg ? String(protocol.vialStrengthMg) : '',
    bacWaterMl: protocol.bacWaterMl ? String(protocol.bacWaterMl) : '',
    doseMg: protocol.doseMg ? String(protocol.doseMg) : '',
  };
}

function VialCard({ protocol, doseLogs }: { protocol: Protocol; doseLogs: RootState['protocol']['doseLogs'] }) {
  const vialStatus = getProtocolVialStatus(protocol, doseLogs);

  return (
    <View style={styles.vialCard}>
      <View style={styles.vialIllustration}>
        <View style={styles.vialCap} />
        <View style={styles.vialNeck} />
        <View style={styles.vialBody}>
          <View style={[styles.vialFill, { height: vialStatus ? clampPercent(vialStatus.fillPercent) : '0%' }]} />
          <View style={styles.vialShine} />
        </View>
      </View>
      <View style={styles.vialInfo}>
        <Text style={styles.vialName}>{protocol.compound}</Text>
        <Text style={styles.vialMeta}>
          {vialStatus ? `${vialStatus.injectionsLeft}/${vialStatus.totalInjections} injections left` : 'Add vial details'}
        </Text>
        {vialStatus && (
          <>
            <Text style={styles.vialUnits}>{vialStatus.syringeUnits.toFixed(1)} units / dose</Text>
            <Text style={styles.vialMath}>
              {protocol.vialStrengthMg} mg + {protocol.bacWaterMl} mL BAC / {protocol.doseMg} mg dose
            </Text>
            <Text style={styles.vialMath}>Taken dose logs used: {vialStatus.usedInjections}</Text>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  addButton: {
    alignItems: 'center',
    backgroundColor: colors.blue,
    borderRadius: radii.control,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  addButtonText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
  },
  card: {
    ...shadows.card,
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: 1,
    marginBottom: 12,
    padding: 14,
  },
  cardHeaderCompact: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  cardMeta: {
    color: colors.textSubtle,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  categoryChip: {
    backgroundColor: colors.black,
    borderColor: colors.border,
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  categoryChipActive: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.blueBright,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  categoryText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '800',
  },
  categoryTextActive: {
    color: colors.cyan,
  },
  container: {
    backgroundColor: colors.background,
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 26,
    paddingTop: 22,
  },
  dropdownButton: {
    alignItems: 'center',
    backgroundColor: colors.black,
    borderColor: colors.borderStrong,
    borderRadius: radii.control,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dropdownLabel: {
    color: colors.textSubtle,
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  dropdownValue: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
    marginTop: 2,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  editText: {
    color: colors.cyan,
    fontSize: 12,
    fontWeight: '900',
  },
  flexButton: {
    flex: 1,
  },
  formButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  input: {
    backgroundColor: colors.black,
    borderColor: colors.border,
    borderRadius: radii.control,
    borderWidth: 1,
    color: colors.text,
    fontSize: 14,
    marginBottom: 8,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  label: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '900',
    marginBottom: 7,
    textTransform: 'uppercase',
  },
  miniChip: {
    backgroundColor: colors.black,
    borderColor: colors.border,
    borderRadius: radii.control,
    borderWidth: 1,
    marginBottom: 7,
    marginRight: 7,
    paddingHorizontal: 9,
    paddingVertical: 7,
  },
  miniChipActive: {
    backgroundColor: colors.blue,
    borderColor: colors.blueBright,
  },
  miniChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 5,
  },
  miniChipText: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'capitalize',
  },
  miniChipTextActive: {
    color: colors.text,
  },
  notesInput: {
    minHeight: 66,
    textAlignVertical: 'top',
  },
  pauseText: {
    color: colors.amber,
    fontSize: 12,
    fontWeight: '900',
  },
  pickerOption: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingVertical: 9,
  },
  pickerOptionMeta: {
    color: colors.textSubtle,
    fontSize: 12,
    marginTop: 2,
  },
  pickerOptionName: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  pickerPanel: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: 1,
    marginBottom: 10,
    padding: 10,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: colors.blue,
    borderRadius: radii.control,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginTop: 4,
    paddingHorizontal: 15,
    paddingVertical: 11,
  },
  primaryButtonText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
  },
  protocolCard: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: 1,
    marginBottom: 10,
    padding: 11,
  },
  protocolDetail: {
    color: colors.textMuted,
    fontSize: 12,
    marginBottom: 4,
    textTransform: 'capitalize',
    width: '50%',
  },
  protocolGoal: {
    color: colors.textSubtle,
    fontSize: 12,
    marginTop: 2,
  },
  protocolGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  protocolActions: {
    alignItems: 'flex-end',
    gap: 8,
  },
  protocolHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  protocolName: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
  },
  protocolTitleBlock: {
    flex: 1,
    paddingRight: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 9,
  },
  rowInput: {
    flex: 1,
  },
  secondaryButton: {
    alignItems: 'center',
    backgroundColor: colors.black,
    borderColor: colors.borderStrong,
    borderRadius: radii.control,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  secondaryButtonText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
  },
  sectionTitle: {
    color: colors.cyan,
    fontSize: 13,
    fontWeight: '900',
    marginBottom: 8,
  },
  statusDot: {
    backgroundColor: colors.green,
    borderRadius: 5,
    height: 10,
    marginRight: 9,
    marginTop: 4,
    width: 10,
  },
  statusDotSkipped: {
    backgroundColor: colors.amber,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
  timelineContent: {
    flex: 1,
  },
  timelineItem: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    paddingVertical: 9,
  },
  timelineMeta: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  timelineTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  title: {
    color: colors.text,
    fontSize: 27,
    fontWeight: '900',
  },
  vialCard: {
    alignItems: 'center',
    backgroundColor: colors.black,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: 1,
    flexDirection: 'row',
    flexGrow: 1,
    flexBasis: '48%',
    gap: 12,
    minWidth: 250,
    padding: 12,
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
    borderRadius: 9,
    borderWidth: 1,
    height: 58,
    overflow: 'hidden',
    width: 38,
  },
  vialCap: {
    backgroundColor: colors.textMuted,
    borderRadius: 3,
    height: 9,
    marginBottom: 2,
    width: 34,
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
    width: 46,
  },
  vialMath: {
    color: colors.textSubtle,
    fontSize: 10,
    lineHeight: 14,
    marginTop: 3,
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
    height: 7,
    width: 24,
  },
  vialName: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
  },
  vialShine: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 3,
    height: 42,
    left: 8,
    position: 'absolute',
    top: 8,
    width: 4,
  },
  vialSetup: {
    backgroundColor: colors.black,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: 1,
    marginBottom: 10,
    padding: 10,
  },
  vialUnits: {
    color: colors.cyan,
    fontSize: 11,
    fontWeight: '800',
    marginTop: 3,
  },
});
