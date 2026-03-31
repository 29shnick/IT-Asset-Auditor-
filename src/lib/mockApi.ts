import { addYears, differenceInDays, parseISO, isValid, parse } from 'date-fns';
import { RawAsset, ProcessedAsset, FleetHealth } from '../types';

const WARRANTY_YEARS = 3;

function parseDateFlexible(dateStr: string): Date {
  if (!dateStr) return new Date();
  
  // Try ISO first
  let d = parseISO(dateStr);
  if (isValid(d)) return d;
  
  // Try common formats
  const formats = ['MM/dd/yyyy', 'M/d/yyyy', 'yyyy-MM-dd', 'dd/MM/yyyy'];
  for (const fmt of formats) {
    d = parse(dateStr, fmt, new Date());
    if (isValid(d)) return d;
  }
  
  return new Date(); // fallback
}

export async function processAssets(rawAssets: RawAsset[]): Promise<FleetHealth> {
  // Simulate network delay for API call
  await new Promise(resolve => setTimeout(resolve, 1500));

  const today = new Date();
  const processed: ProcessedAsset[] = rawAssets
    .filter(raw => raw['Asset Tag'] && raw['Purchase Date']) // Filter out empty rows
    .map(raw => {
      const purchaseDate = parseDateFlexible(raw['Purchase Date']);
      const expirationDate = addYears(purchaseDate, WARRANTY_YEARS);
      const daysUntil = differenceInDays(expirationDate, today);

      let status: ProcessedAsset['status'] = 'Healthy';
      if (daysUntil < 0) {
        status = 'Overdue';
      } else if (daysUntil <= 90) {
        status = 'Expiring Soon';
      }

      return {
        assetTag: raw['Asset Tag'] || 'UNKNOWN',
        model: raw['Model'] || 'Unknown Model',
        type: raw['Type'] || 'Unknown Type',
        purchaseDate: purchaseDate.toISOString().split('T')[0],
        assignedTo: raw['Assigned To'] || 'Unassigned',
        warrantyExpiration: expirationDate.toISOString().split('T')[0],
        status,
        daysUntilExpiration: daysUntil
      };
    });

  return {
    total: processed.length,
    healthy: processed.filter(a => a.status === 'Healthy').length,
    expiringSoon: processed.filter(a => a.status === 'Expiring Soon').length,
    overdue: processed.filter(a => a.status === 'Overdue').length,
    assets: processed
  };
}
