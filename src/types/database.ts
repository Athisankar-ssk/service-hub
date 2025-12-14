export type AppRole = 'advisor' | 'technician' | 'cashier' | 'manager';

export type JobStatus = 'pending' | 'in_progress' | 'completed';

export interface Profile {
  id: string;
  username: string;
  created_at: string;
  updated_at: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  role: AppRole;
  created_at: string;
}

export interface JobCard {
  id: string;
  customer_name: string;
  vehicle_number: string;
  issue: string;
  status: JobStatus;
  completion_note: string | null;
  created_by: string;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
}

export interface Technician {
  user_id: string;
  username: string;
}
