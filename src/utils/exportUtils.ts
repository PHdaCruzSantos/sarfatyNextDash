import type { Telemetry, Machine } from '../types';

export const generateCsvContent = (data: Telemetry[], machines: Machine[]): string => {
  const machineInfo = machines.map(m => `Machine: ${m.name} (ID: ${m.id})`).join('; ');
  const metadata = [
    `Report Generated: ${new Date().toLocaleString()}`,
    `Analyzed Machines: ${machineInfo}`,
    ''
  ].join('\n');

  if (data.length === 0) return metadata + '\nNo telemetry data available for selected criteria.';

  const header = ['Timestamp', 'Machine', 'Sensor', 'Value', 'Unit'];
  const rows = data.map(row => {
    const machineName = row.machineName || machines.find(m => m.id === row.machineId)?.name || row.machineId;
    return [
      row.timestamp,
      machineName,
      row.sensor,
      row.value,
      row.unit
    ].map(field => `"${field}"`).join(',');
  });

  return [metadata, header.join(','), ...rows].join('\n');
};

export const downloadCsv = (content: string, filename: string) => {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};
