export interface RawAsset {
  'Asset Tag': string;
  'Model': string;
  'Type': string;
  'Purchase Date': string;
  'Assigned To': string;
}

export type AssetStatus = 'Healthy' | 'Expiring Soon' | 'Overdue';

export interface ProcessedAsset {
  assetTag: string;
  model: string;
  type: string;
  purchaseDate: string;
  assignedTo: string;
  warrantyExpiration: string;
  status: AssetStatus;
  daysUntilExpiration: number;
}

export interface FleetHealth {
  total: number;
  healthy: number;
  expiringSoon: number;
  overdue: number;
  assets: ProcessedAsset[];
}
