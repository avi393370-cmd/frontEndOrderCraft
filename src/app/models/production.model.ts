export interface ProductionSchedule {
  id: string;
  productName: string;
  batchNumber: string;
  plannedQuantity: number;
  actualQuantity?: number;
  startDate: Date;
  endDate: Date;
  actualStartDate?: Date;
  actualEndDate?: Date;
  status: ProductionStatus;
  priority: ProductionPriority;
  assignedTo: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum ProductionStatus {
  SCHEDULED = 'scheduled',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  ON_HOLD = 'on_hold'
}

export enum ProductionPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent'
}

export interface ProductionResource {
  id: string;
  name: string;
  type: ResourceType;
  capacity: number;
  currentUtilization: number;
  status: ResourceStatus;
}

export enum ResourceType {
  MACHINE = 'machine',
  WORKER = 'worker',
  TOOL = 'tool'
}

export enum ResourceStatus {
  AVAILABLE = 'available',
  IN_USE = 'in_use',
  MAINTENANCE = 'maintenance',
  UNAVAILABLE = 'unavailable'
}