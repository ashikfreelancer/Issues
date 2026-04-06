export type ApprovalStatus = 'pending' | 'admin_approved' | 'super_admin_approved' | 'rejected' | 'successful';

export interface Branch {
  id: string;
  name: string;
  code: string;
  location: string;
}

export interface Issue {
  id: string;
  branchId: string;
  branchName: string;
  title: string;
  description: string;
  pdfUrl?: string;
  status: ApprovalStatus;
  createdAt: string;
  adminApprovedBy?: string;
  superAdminApprovedBy?: string;
}

export type UserRole = 'branch' | 'admin' | 'super_admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  password?: string; // In a real app, this would be hashed
  role: UserRole;
  branchId?: string;
  isApproved: boolean;
  createdAt: string;
}
