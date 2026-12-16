import type {
  AdminStatisticsResponse,
  AdminUpdatePasswordRequest,
  AuthUser,
  ClaimMitraInvitationRequest,
  ClaimMitraInvitationResponse,
  CreateMahasiswaRequest,
  CreateMitraInvitationRequest,
  JobVacancy,
  LoginResponse,
  Mahasiswa,
  MitraInvitation,
  OnboardingMitraProfileRequest,
  PageMetadata,
  UpdateMahasiswaRequest,
  VerifyMitraInvitationResponse,
  WebResponse,
} from '../types/api';

const RAW_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? '' : 'https://api-pathfinder.wandi.dev');

export const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, '');

export const TOKEN_STORAGE_KEY = 'pathfinder_admin_token';

export class ApiError extends Error {
  status: number;
  errors?: string;

  constructor(message: string, status: number, errors?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

async function request<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {},
): Promise<WebResponse<T>> {
  const { token, headers, ...rest } = options;
  const authToken = token !== undefined ? token : localStorage.getItem(TOKEN_STORAGE_KEY);

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...headers,
    },
  });

  const text = await response.text();
  let parsed: WebResponse<T> | null = null;
  if (text) {
    try {
      parsed = JSON.parse(text) as WebResponse<T>;
    } catch {
      throw new ApiError('Format respons server tidak valid.', response.status);
    }
  }

  if (!response.ok || !parsed || !parsed.success) {
    const message =
      parsed?.message ||
      parsed?.errors ||
      `Permintaan gagal dengan status ${response.status}`;
    throw new ApiError(message, response.status, parsed?.errors);
  }

  return parsed;
}

export const authApi = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const res = await request<LoginResponse>('/api/auth/login', {
      method: 'POST',
      token: null,
      body: JSON.stringify({ email, password }),
    });
    return res.data;
  },

  async me(token?: string): Promise<AuthUser> {
    const res = await request<AuthUser>('/api/auth/me', {
      method: 'GET',
      token,
    });
    return res.data;
  },
};

export const adminStatsApi = {
  async getStatistics(months = 6): Promise<AdminStatisticsResponse> {
    const res = await request<AdminStatisticsResponse>(
      `/api/admin/statistics?months=${months}`,
    );
    return res.data;
  },
};

export const adminInvitationsApi = {
  async list(params: {
    page?: number;
    size?: number;
    status?: string;
    search?: string;
  }): Promise<{ items: MitraInvitation[]; paging?: PageMetadata }> {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.size) query.set('size', String(params.size));
    if (params.status && params.status !== 'all') query.set('status', params.status);
    if (params.search?.trim()) query.set('search', params.search.trim());
    const qs = query.toString();
    const res = await request<MitraInvitation[]>(
      `/api/admin/mitra-invitations${qs ? `?${qs}` : ''}`,
    );
    return { items: res.data ?? [], paging: res.paging };
  },

  async create(payload: CreateMitraInvitationRequest): Promise<MitraInvitation> {
    const res = await request<MitraInvitation>('/api/admin/mitra-invitations', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async revoke(id: string): Promise<MitraInvitation> {
    const res = await request<MitraInvitation>(
      `/api/admin/mitra-invitations/${encodeURIComponent(id)}/revoke`,
      { method: 'PATCH' },
    );
    return res.data;
  },
};

export const mitraOnboardingApi = {
  async verifyCode(code: string): Promise<VerifyMitraInvitationResponse> {
    const res = await request<VerifyMitraInvitationResponse>(
      '/api/mitra/invitations/verify',
      {
        method: 'POST',
        token: null,
        body: JSON.stringify({ code }),
      },
    );
    return res.data;
  },

  async claimCode(
    payload: ClaimMitraInvitationRequest,
  ): Promise<ClaimMitraInvitationResponse> {
    const res = await request<ClaimMitraInvitationResponse>(
      '/api/mitra/invitations/claim',
      {
        method: 'POST',
        token: null,
        body: JSON.stringify(payload),
      },
    );
    return res.data;
  },

  async submitOnboardingProfile(
    token: string,
    payload: OnboardingMitraProfileRequest,
  ): Promise<AuthUser> {
    const res = await request<AuthUser>('/api/mitra/profile/onboarding', {
      method: 'PUT',
      token,
      body: JSON.stringify(payload),
    });
    return res.data;
  },
};

export const adminMahasiswaApi = {
  async list(params: {
    page?: number;
    size?: number;
    search?: string;
  }): Promise<{ items: Mahasiswa[]; paging?: PageMetadata }> {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.size) query.set('size', String(params.size));
    if (params.search?.trim()) query.set('search', params.search.trim());
    const qs = query.toString();
    const res = await request<Mahasiswa[]>(
      `/api/admin/mahasiswa${qs ? `?${qs}` : ''}`,
    );
    return { items: res.data ?? [], paging: res.paging };
  },

  async create(payload: CreateMahasiswaRequest): Promise<Mahasiswa> {
    const res = await request<Mahasiswa>('/api/admin/mahasiswa', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async update(id: string, payload: UpdateMahasiswaRequest): Promise<Mahasiswa> {
    const res = await request<Mahasiswa>(
      `/api/admin/mahasiswa/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    );
    return res.data;
  },

  async remove(id: string): Promise<void> {
    await request<null>(`/api/admin/mahasiswa/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};

export const adminUsersApi = {
  async list(params: {
    page?: number;
    size?: number;
    search?: string;
    role?: string;
  }): Promise<{ items: AuthUser[]; paging?: PageMetadata }> {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.size) query.set('size', String(params.size));
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.role && params.role !== 'all') query.set('role', params.role);
    const qs = query.toString();
    const res = await request<AuthUser[]>(
      `/api/admin/users${qs ? `?${qs}` : ''}`,
    );
    return { items: res.data ?? [], paging: res.paging };
  },

  async updatePassword(
    id: string,
    payload: AdminUpdatePasswordRequest,
  ): Promise<AuthUser> {
    const res = await request<AuthUser>(
      `/api/admin/users/${encodeURIComponent(id)}/password`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    );
    return res.data;
  },
};

export const jobsApi = {
  async list(params: {
    page?: number;
    size?: number;
    search?: string;
    category?: string;
    status?: string;
  }): Promise<{ items: JobVacancy[]; paging?: PageMetadata }> {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.size) query.set('size', String(params.size));
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.category) query.set('category', params.category);
    if (params.status) query.set('status', params.status);
    const qs = query.toString();
    const res = await request<JobVacancy[]>(`/api/jobs${qs ? `?${qs}` : ''}`);
    return { items: res.data ?? [], paging: res.paging };
  },

  async get(id: string): Promise<JobVacancy> {
    const res = await request<JobVacancy>(`/api/jobs/${encodeURIComponent(id)}`);
    return res.data;
  },
};
