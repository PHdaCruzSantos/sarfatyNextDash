import type { Machine, Telemetry } from '../types';

export type MachineStatus = 'operating' | 'stopped' | 'maintenance' | 'error';

export interface EnrichedMachine extends Machine {
  type: string;
  status: MachineStatus;
  statusReason?: string;
  lastTelemetry?: Telemetry;
  telemetryHistory: Telemetry[];
}

export const enrichMachineData = (machines: Machine[], telemetry: Telemetry[]): EnrichedMachine[] => {
  return machines.map(machine => {
    // Derive type from name (e.g., "Compressor Alpha" -> "Compressor")
    const type = machine.name.split(' ')[0] || 'Unknown';
    
    // Get telemetry for this machine
    const machineTelemetry = telemetry
      .filter(t => t.machineId === machine.id)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    const lastTelemetry = machineTelemetry[0];

    // Determine status based on thresholds
    let status: MachineStatus = 'operating';
    let statusReason: string | undefined;

    if (!lastTelemetry) {
      status = 'stopped'; // Assume stopped if no data
      statusReason = 'No telemetry data';
    } else {
      const { sensor, value, unit } = lastTelemetry;
      
      if (sensor === 'temperature') {
        if (value > 100) {
          status = 'error';
          statusReason = `Critical Temp: ${value}${unit}`;
        } else if (value > 80) {
          status = 'maintenance';
          statusReason = `High Temp: ${value}${unit}`;
        }
      } else if (sensor === 'vibration') {
        if (value > 5) {
          status = 'error';
          statusReason = `Critical Vib: ${value}${unit}`;
        } else if (value > 3) {
          status = 'maintenance';
          statusReason = `High Vib: ${value}${unit}`;
        }
      } else if (sensor === 'humidity') {
        if (value > 80) {
          status = 'maintenance';
          statusReason = `High Humidity: ${value}${unit}`;
        }
      } else if (sensor === 'energy') {
        if (value < 1) {
          status = 'stopped';
          statusReason = 'Low Energy Consumption';
        }
      }
    }

    return {
      ...machine,
      type,
      status,
      statusReason,
      lastTelemetry,
      telemetryHistory: machineTelemetry
    };
  });
};
