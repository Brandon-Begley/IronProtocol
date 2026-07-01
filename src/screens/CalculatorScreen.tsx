import React, { useMemo, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { colors, radii, shadows } from '../theme';

const doseOptionsMg = ['0.1', '0.25', '0.5', '1', '2', '2.5', '5', '7.5', '10', '12.5', '15'];
const strengthOptionsMg = ['1', '5', '10', '15', '20', '50'];
const bacWaterOptionsMl = ['0.5', '1', '1.5', '2', '2.5', '3'];
const syringeCapacities = ['30', '50', '100'];

const asNumber = (value: string) => Number(value.replace(',', '.'));
const clampPercent = (value: number) => `${Math.max(0, Math.min(100, value))}%`;

export function CalculatorScreen() {
  const [calcForm, setCalcForm] = useState({
    doseMg: '1',
    peptideStrengthMg: '5',
    bacWaterMl: '2',
    injectionsUsed: '0',
    syringeCapacityUnits: '100',
  });

  const calculatorResult = useMemo(() => {
    const doseMg = asNumber(calcForm.doseMg);
    const peptideStrengthMg = asNumber(calcForm.peptideStrengthMg);
    const bacWaterMl = asNumber(calcForm.bacWaterMl);
    const injectionsUsed = Math.max(0, Math.floor(asNumber(calcForm.injectionsUsed) || 0));
    const syringeCapacityUnits = asNumber(calcForm.syringeCapacityUnits);
    const syringeCapacityMl = syringeCapacityUnits / 100;

    if (!doseMg || !peptideStrengthMg || !bacWaterMl || !syringeCapacityUnits) {
      return null;
    }

    const concentrationMgPerMl = peptideStrengthMg / bacWaterMl;
    const doseMl = doseMg / concentrationMgPerMl;
    const syringeUnits = doseMl * 100;
    const syringeFillPercent = (doseMl / syringeCapacityMl) * 100;
    const totalInjections = doseMl > 0 ? Math.floor(bacWaterMl / doseMl) : 0;
    const injectionsLeft = Math.max(0, totalInjections - injectionsUsed);
    const usedVolumeMl = Math.min(bacWaterMl, injectionsUsed * doseMl);
    const remainingVolumeMl = Math.max(0, bacWaterMl - usedVolumeMl);
    const vialFillPercent = (remainingVolumeMl / bacWaterMl) * 100;

    return {
      concentrationMgPerMl,
      doseMl,
      injectionsLeft,
      remainingVolumeMl,
      syringeCapacityUnits,
      syringeFillPercent,
      syringeUnits,
      totalInjections,
      vialFillPercent,
    };
  }, [calcForm]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Calculator</Text>
        <Text style={styles.subtitle}>Set dose, strength, BAC water, and syringe size to calculate draw units.</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.cardIconRow}>
          <MaterialIcons name="science" size={22} color={colors.cyan} />
          <View>
            <Text style={styles.cardTitle}>Vial & Syringe Preview</Text>
            <Text style={styles.cardMeta}>Live fill levels update as you edit values.</Text>
          </View>
        </View>

        <Image
          source={require('../../assets/vial-syringe-photo.png')}
          style={styles.productPhoto}
          resizeMode="contain"
        />

        <View style={styles.visualGrid}>
          <View style={styles.visualPanel}>
            <Text style={styles.visualTitle}>Vial</Text>
            <View style={styles.vialWrap}>
              <View style={styles.vialCap} />
              <View style={styles.vialBody}>
                <View style={[styles.vialFill, { height: calculatorResult ? clampPercent(calculatorResult.vialFillPercent) : '0%' }]} />
                <View style={styles.vialShine} />
              </View>
            </View>
            <Text style={styles.visualValue}>
              {calculatorResult ? `${calculatorResult.injectionsLeft} injections left` : 'Enter values'}
            </Text>
            <Text style={styles.visualMeta}>
              {calculatorResult ? `${calculatorResult.remainingVolumeMl.toFixed(2)} mL left` : 'Based on doses used'}
            </Text>
          </View>

          <View style={styles.visualPanel}>
            <Text style={styles.visualTitle}>Syringe</Text>
            <View style={styles.syringeWrap}>
              <View style={styles.syringeNeedle} />
              <View style={styles.syringeBarrel}>
                <View style={[styles.syringeFill, { width: calculatorResult ? clampPercent(calculatorResult.syringeFillPercent) : '0%' }]} />
                {[0, 1, 2, 3, 4].map(mark => <View key={mark} style={styles.syringeTick} />)}
              </View>
              <View style={styles.syringePlunger} />
            </View>
            <Text style={styles.visualValue}>
              {calculatorResult ? `Draw to ${calculatorResult.syringeUnits.toFixed(1)} units` : 'Enter values'}
            </Text>
            <Text style={styles.visualMeta}>
              {calculatorResult ? `${calculatorResult.syringeCapacityUnits} unit syringe` : 'U-100 insulin syringe'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <CalculatorBlock
          title="Dose of Peptide"
          options={doseOptionsMg}
          suffix="mg"
          value={calcForm.doseMg}
          placeholder="Custom dose in mg"
          onChange={(doseMg) => setCalcForm({ ...calcForm, doseMg })}
        />

        <CalculatorBlock
          title="Strength of Peptide"
          options={strengthOptionsMg}
          suffix="mg"
          value={calcForm.peptideStrengthMg}
          placeholder="Total peptide strength in vial (mg)"
          onChange={(peptideStrengthMg) => setCalcForm({ ...calcForm, peptideStrengthMg })}
        />

        <CalculatorBlock
          title="BAC Water Amount"
          options={bacWaterOptionsMl}
          suffix="mL"
          value={calcForm.bacWaterMl}
          placeholder="Custom BAC water amount in mL"
          onChange={(bacWaterMl) => setCalcForm({ ...calcForm, bacWaterMl })}
        />

        <Text style={styles.label}>Vial usage</Text>
        <TextInput
          style={styles.input}
          placeholder="Injections already used"
          placeholderTextColor={colors.textSubtle}
          value={calcForm.injectionsUsed}
          onChangeText={(injectionsUsed) => setCalcForm({ ...calcForm, injectionsUsed })}
          keyboardType="number-pad"
        />

        <Text style={styles.label}>Syringe size</Text>
        <View style={styles.capacityGrid}>
          {syringeCapacities.map(capacity => (
            <TouchableOpacity
              key={capacity}
              style={[styles.capacityChip, calcForm.syringeCapacityUnits === capacity && styles.capacityChipActive]}
              onPress={() => setCalcForm({ ...calcForm, syringeCapacityUnits: capacity })}
            >
              <Text style={[styles.capacityText, calcForm.syringeCapacityUnits === capacity && styles.capacityTextActive]}>
                {capacity} units
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.cardIconRow}>
          <MaterialIcons name="check-circle" size={22} color={colors.green} />
          <View>
            <Text style={styles.cardTitle}>Results</Text>
            <Text style={styles.cardMeta}>U-100 syringe units are calculated from mg/mL concentration.</Text>
          </View>
        </View>
        {calculatorResult ? (
          <View style={styles.resultBox}>
            <Text style={styles.resultText}>Peptide dose: {calcForm.doseMg} mg</Text>
            <Text style={styles.resultText}>Concentration: {calculatorResult.concentrationMgPerMl.toFixed(2)} mg/mL</Text>
            <Text style={styles.resultText}>Draw volume: {calculatorResult.doseMl.toFixed(3)} mL</Text>
            <Text style={styles.resultHighlight}>Draw syringe to: {calculatorResult.syringeUnits.toFixed(2)} units</Text>
            <Text style={styles.resultText}>{calculatorResult.totalInjections} total injections per full vial</Text>
          </View>
        ) : (
          <Text style={styles.emptyText}>Enter dose, peptide strength, BAC water, and syringe size.</Text>
        )}
        <Text style={styles.disclaimer}>
          Informational only. Confirm preparation, dosing, sterility, and safety with a qualified clinician.
        </Text>
      </View>
    </ScrollView>
  );
}

interface CalculatorBlockProps {
  title: string;
  options: string[];
  suffix: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}

function CalculatorBlock({ title, options, suffix, value, placeholder, onChange }: CalculatorBlockProps) {
  return (
    <View style={styles.calculatorBlock}>
      <Text style={styles.calculatorTitle}>{title}</Text>
      <View style={styles.calculatorChipGrid}>
        {options.map(option => (
          <TouchableOpacity
            key={option}
            style={[styles.calculatorChip, value === option && styles.calculatorChipActive]}
            onPress={() => onChange(option)}
          >
            <Text style={[styles.calculatorChipText, value === option && styles.calculatorChipTextActive]}>
              {option} {suffix}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor={colors.textSubtle}
        value={value}
        onChangeText={onChange}
        keyboardType="decimal-pad"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  calculatorBlock: {
    backgroundColor: colors.black,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: 1,
    marginBottom: 9,
    padding: 10,
  },
  calculatorChip: {
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.border,
    borderRadius: radii.pill,
    borderWidth: 1,
    minWidth: 62,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  calculatorChipActive: {
    backgroundColor: colors.blue,
    borderColor: colors.blueBright,
  },
  calculatorChipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginBottom: 9,
  },
  calculatorChipText: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '800',
  },
  calculatorChipTextActive: {
    color: colors.text,
  },
  calculatorTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
    marginBottom: 9,
  },
  capacityChip: {
    alignItems: 'center',
    backgroundColor: colors.black,
    borderColor: colors.border,
    borderRadius: radii.control,
    borderWidth: 1,
    flexBasis: '31%',
    marginBottom: 7,
    paddingVertical: 9,
  },
  capacityChipActive: {
    backgroundColor: colors.blue,
    borderColor: colors.blueBright,
  },
  capacityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  capacityText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '800',
  },
  capacityTextActive: {
    color: colors.text,
  },
  card: {
    ...shadows.card,
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: 1,
    marginBottom: 12,
    padding: 13,
  },
  cardIconRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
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
  container: {
    backgroundColor: colors.background,
    flex: 1,
  },
  content: {
    padding: 14,
    paddingBottom: 28,
    paddingTop: 22,
  },
  disclaimer: {
    color: colors.textSubtle,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 10,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  header: {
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
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  label: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  productPhoto: {
    backgroundColor: colors.black,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: 1,
    height: 170,
    marginBottom: 10,
    width: '100%',
  },
  resultBox: {
    backgroundColor: colors.black,
    borderColor: colors.borderStrong,
    borderRadius: radii.card,
    borderWidth: 1,
    padding: 10,
  },
  resultHighlight: {
    color: colors.cyan,
    fontSize: 16,
    fontWeight: '900',
    marginTop: 4,
  },
  resultText: {
    color: colors.textMuted,
    fontSize: 13,
    marginBottom: 5,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 5,
  },
  syringeBarrel: {
    alignItems: 'center',
    backgroundColor: 'rgba(248,250,252,0.1)',
    borderColor: colors.borderStrong,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    height: 28,
    overflow: 'hidden',
    width: 128,
  },
  syringeFill: {
    backgroundColor: colors.cyan,
    height: '100%',
    left: 0,
    opacity: 0.85,
    position: 'absolute',
  },
  syringeNeedle: {
    backgroundColor: colors.textMuted,
    height: 1,
    width: 34,
  },
  syringePlunger: {
    backgroundColor: colors.textMuted,
    borderRadius: 2,
    height: 42,
    width: 8,
  },
  syringeTick: {
    backgroundColor: 'rgba(248,250,252,0.5)',
    height: 18,
    marginHorizontal: 10,
    width: 1,
  },
  syringeWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 12,
    marginTop: 4,
    minHeight: 92,
  },
  title: {
    color: colors.text,
    fontSize: 27,
    fontWeight: '900',
  },
  vialBody: {
    backgroundColor: 'rgba(248,250,252,0.08)',
    borderColor: colors.borderStrong,
    borderRadius: 12,
    borderWidth: 1,
    height: 92,
    overflow: 'hidden',
    width: 56,
  },
  vialCap: {
    backgroundColor: colors.textMuted,
    borderRadius: 4,
    height: 12,
    marginBottom: 3,
    width: 42,
  },
  vialFill: {
    backgroundColor: colors.blueBright,
    bottom: 0,
    left: 0,
    opacity: 0.75,
    position: 'absolute',
    right: 0,
  },
  vialShine: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 3,
    height: 70,
    left: 10,
    position: 'absolute',
    top: 10,
    width: 5,
  },
  vialWrap: {
    alignItems: 'center',
    marginBottom: 12,
    minHeight: 98,
  },
  visualGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 0,
  },
  visualMeta: {
    color: colors.textSubtle,
    fontSize: 11,
    textAlign: 'center',
  },
  visualPanel: {
    alignItems: 'center',
    backgroundColor: colors.black,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: 1,
    flex: 1,
    padding: 10,
  },
  visualTitle: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '900',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  visualValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
    marginBottom: 3,
    textAlign: 'center',
  },
});
