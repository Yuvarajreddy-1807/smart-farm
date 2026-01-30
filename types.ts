
export enum UserRole {
  FARMER = 'FARMER',
  SUPERVISOR = 'SUPERVISOR'
}

export enum PaymentStatus {
  UNPAID = 'UNPAID',
  PAID = 'PAID'
}

export enum VerificationStatus {
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED'
}

export interface User {
  id: string; // FARM-XXXX or SUP-XXXX
  name: string;
  mobile: string;
  role: UserRole;
  photoUrl?: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'VERIFICATION' | 'PASSWORD_CHANGE' | 'PAYMENT';
  data?: any;
  read: boolean;
  timestamp: number;
}

export interface WorkEntry {
  id: string;
  projectId: string; // Project now represents a specific Field Session
  projectTitle: string; // This will be the Field Name
  fieldName: string;
  fieldSize: number; // in acres
  cropName: string;
  cropSize: number; // in acres (part of field)
  date: string;
  farmerId: string;
  supervisorId: string;
  workType: string;
  acres: number; // Acres worked on that day
  maleWorkers: number;
  femaleWorkers: number;
  maleWage: number; 
  femaleWage: number; 
  totalWage: number;
  paymentStatus: PaymentStatus;
  isSettled: boolean;
  verificationStatus: VerificationStatus;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  farmerId: string;
  supervisorId: string;
  dailyRate: number;
  status: 'PRESENT' | 'ABSENT';
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}
