export interface Location {
  id: string;
  name: string;
}

export interface Machine {
  id: string;
  name: string;
  locationId: string;
}

export interface Telemetry {
  timestamp: string;
  machineId: string;
  sensor: string;
  value: number;
  unit: string;
  machineName?: string;
}

export interface IotData {
  locations: Location[];
  machines: Machine[];
  telemetry: Telemetry[];
}
