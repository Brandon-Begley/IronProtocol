import { DoseLog, Protocol } from '../redux/protocolSlice';

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export function getProtocolVialStatus(protocol: Protocol, doseLogs: DoseLog[]) {
  const vialStrengthMg = protocol.vialStrengthMg;
  const bacWaterMl = protocol.bacWaterMl;
  const doseMg = protocol.doseMg ?? (protocol.doseUnit === 'mg' ? protocol.doseAmount : undefined);

  if (!vialStrengthMg || !bacWaterMl || !doseMg) {
    return null;
  }

  const concentrationMgPerMl = vialStrengthMg / bacWaterMl;
  const drawMl = doseMg / concentrationMgPerMl;
  const syringeUnits = drawMl * 100;
  const totalInjections = drawMl > 0 ? Math.floor(bacWaterMl / drawMl) : 0;
  const usedInjections = doseLogs.filter(log => log.protocolId === protocol.id && log.status === 'taken').length;
  const injectionsLeft = Math.max(0, totalInjections - usedInjections);
  const remainingMl = Math.max(0, bacWaterMl - usedInjections * drawMl);
  const fillPercent = clamp((remainingMl / bacWaterMl) * 100, 0, 100);

  return {
    concentrationMgPerMl,
    drawMl,
    fillPercent,
    injectionsLeft,
    remainingMl,
    syringeUnits,
    totalInjections,
    usedInjections,
  };
}
