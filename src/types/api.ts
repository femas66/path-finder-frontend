export interface PageMetadata {
  page: number;
  size: number;
  total_item: number;
  total_page: number;
}

export interface WebResponse<T> {
  success: boolean;
  message: string;
  data: T;
  paging?: PageMetadata;
  errors?: string;
}

export type UserRole = 'admin' | 'mitra' | 'mahasiswa';

export interface AuthUser {
  id: string;
  nim?: string;
  name: string;
  email: string;
  role: UserRole | string;
  profile_picture?: string;
  location?: string;
  address?: string;
  industry?: string;
  description?: string;
  phone?: string;
  website?: string;
  is_profile_completed: boolean;
  cv?: string;
  portfolio_url?: string;
  created_at: string;
  updated_at: string;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export interface AdminStatisticsSummary {
  total_mahasiswa: number;
  total_mitra: number;
  total_admin: number;
  total_jobs: number;
  active_jobs: number;
  closed_jobs: number;
  total_applications: number;
  pending_applications: number;
  accepted_applications: number;
  rejected_applications: number;
  mahasiswa_with_story: number;
  mahasiswa_without_story: number;
  mahasiswa_accepted_internship: number;
  internship_absorption_rate: number;
  total_invitations: number;
  active_invitations: number;
  used_invitations: number;
  revoked_invitations: number;
  expired_invitations: number;
}

export interface JobCategoryStat {
  category: string;
  total: number;
  active: number;
  closed: number;
}

export interface ApplicationStatusStat {
  pending: number;
  accepted: number;
  rejected: number;
  acceptance_rate: number;
}

export interface TopCompanyStat {
  mitra_id: string;
  company_name: string;
  total_jobs: number;
  total_applications: number;
  accepted_applications: number;
}

export interface MonthlyTrendStat {
  month: string;
  new_mahasiswa: number;
  new_mitra: number;
  new_jobs: number;
  new_applications: number;
  accepted_applications: number;
}

export interface AdminStatisticsResponse {
  months: number;
  summary: AdminStatisticsSummary;
  job_categories: JobCategoryStat[];
  application_statuses: ApplicationStatusStat;
  top_companies: TopCompanyStat[];
  monthly_trends: MonthlyTrendStat[];
}

export type InvitationStatus = 'active' | 'used' | 'revoked' | 'expired';

export interface MitraInvitation {
  id: string;
  code: string;
  note?: string;
  status: InvitationStatus;
  created_by?: string;
  used_by?: string;
  expired_at: string;
  used_at?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateMitraInvitationRequest {
  note?: string;
  expires_in_days?: number;
}

export interface VerifyMitraInvitationResponse {
  valid: boolean;
  code: string;
  note?: string;
  expired_at: string;
}

export interface ClaimMitraInvitationRequest {
  code: string;
  email: string;
  password: string;
  confirm_password: string;
}

export interface ClaimMitraInvitationResponse {
  token: string;
  user: AuthUser;
  next_step: string;
}

export interface OnboardingMitraProfileRequest {
  nama_perusahaan: string;
  alamat: string;
  bidang_industri: string;
  deskripsi?: string;
  no_telepon?: string;
  website?: string;
  foto_profile?: string;
}

export interface Mahasiswa {
  id: string;
  nim: string;
  name: string;
  email: string;
  role: string;
  profile_picture?: string;
  cv?: string;
  portfolio_url?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateMahasiswaRequest {
  name: string;
  email: string;
  nim: string;
  profile_picture?: string;
  cv?: string;
  portfolio_url?: string;
}

export interface UpdateMahasiswaRequest {
  name?: string;
  email?: string;
  nim?: string;
  password?: string;
  profile_picture?: string;
  cv?: string;
  portfolio_url?: string;
}

export interface AdminUpdatePasswordRequest {
  password: string;
  confirm_password: string;
}

export interface JobVacancy {
  id: string;
  mitra_id?: string | null;
  status: 'aktif' | 'ditutup' | string;
  title: string;
  category: string;
  company: string;
  description: string;
  location: string;
  work_type: string;
  source: string;
  source_url: string;
  required_skills: string[];
  optional_skills: string[];
  created_at: string;
  updated_at: string;
}
