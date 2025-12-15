export enum UserRole {
  DONOR = 'DONOR',
  REQUESTER = 'REQUESTER' // Although users can be both, this might track current mode
}

export enum RequestCategory {
  FOOD = 'Food & Groceries',
  CLOTHING = 'Clothing',
  EDUCATION = 'Books & Education',
  FURNITURE = 'Furniture',
  ELECTRONICS = 'Electronics',
  MEDICAL = 'Medical Supplies (Non-Prescription)',
  OTHER = 'Other'
}

export enum RequestStatus {
  OPEN = 'OPEN',
  FULFILLED = 'FULFILLED'
}

export interface User {
  id: string;
  name: string;
  address: string;
  age: number;
  phone: string;
  email?: string;
  points: number;
  joinedDate: string;
}

export interface HelpRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  category: RequestCategory;
  description: string;
  itemNeeded: string;
  status: RequestStatus;
  createdAt: string;
  fulfilledBy?: string; // Donor ID
  aiAnalysis?: string; // Optional AI enhancement text
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  read: boolean;
  date: string;
}