import { 
  AuthoritativeOrganizationProfile, 
  CentralImpactData, 
  FinancialTransparencyData, 
  VerifiedTeamMember 
} from '../types';
import { 
  AUTHORITATIVE_ORGANIZATION_PROFILE, 
  AUTHORITATIVE_IMPACT_DATA, 
  AUTHORITATIVE_FINANCIAL_TRANSPARENCY, 
  VERIFIED_TEAM_ROSTER 
} from '../data/authoritativeData';
import { authService } from './authService';

const STORAGE_KEYS = {
  PROFILE: 'helps_ngo_auth_profile_v1',
  IMPACT: 'helps_ngo_auth_impact_v1',
  TRANSPARENCY: 'helps_ngo_auth_transparency_v1',
  TEAM: 'helps_ngo_auth_team_v1'
};

type Listener = () => void;

class AuthoritativeOrgService {
  private listeners: Set<Listener> = new Set();
  private profile: AuthoritativeOrganizationProfile;
  private impactData: CentralImpactData;
  private transparencyData: FinancialTransparencyData;
  private teamMembers: VerifiedTeamMember[];

  constructor() {
    this.profile = this.loadFromStorage(STORAGE_KEYS.PROFILE, AUTHORITATIVE_ORGANIZATION_PROFILE);
    this.impactData = this.loadFromStorage(STORAGE_KEYS.IMPACT, AUTHORITATIVE_IMPACT_DATA);
    this.transparencyData = this.loadFromStorage(STORAGE_KEYS.TRANSPARENCY, AUTHORITATIVE_FINANCIAL_TRANSPARENCY);
    this.teamMembers = this.loadFromStorage(STORAGE_KEYS.TEAM, VERIFIED_TEAM_ROSTER);

    // Initial sync with backend server
    this.syncFromServer();
  }

  private getAuthHeaders(includeJson = false): Record<string, string> {
    const headers: Record<string, string> = {};
    if (includeJson) {
      headers['Content-Type'] = 'application/json';
    }
    const token = authService.getServerAuthToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  private async persistToServer(endpoint: string, payload: unknown): Promise<void> {
    const res = await fetch(endpoint, {
      method: 'PUT',
      headers: this.getAuthHeaders(true),
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        authService.setServerAuthToken(null);
      }
      const errBody = await res.json().catch(() => ({}));
      throw new Error(
        errBody?.error ||
          (res.status === 401
            ? 'Admin server verification required before saving official records.'
            : res.status === 403
            ? 'Only authorized Administrators can modify official records.'
            : 'Unable to save changes to the server.')
      );
    }
  }

  private loadFromStorage<T>(key: string, fallback: T): T {
    try {
      const stored = localStorage.getItem(key);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {
      // safe fallback
    }
    return fallback;
  }

  private saveToStorage<T>(key: string, value: T) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn('[AuthoritativeOrgService] LocalStorage error:', e);
    }
  }

  private notify() {
    this.listeners.forEach(fn => fn());
  }

  public subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  // Synchronize state with backend server
  public async syncFromServer(): Promise<void> {
    try {
      const res = await fetch('/api/ngo/authoritative-profile', {
        headers: this.getAuthHeaders(false)
      });
      if (res.ok) {
        const data = await res.json();
        if (data.profile) {
          this.profile = data.profile;
          this.saveToStorage(STORAGE_KEYS.PROFILE, this.profile);
        }
        if (data.impact) {
          this.impactData = data.impact;
          this.saveToStorage(STORAGE_KEYS.IMPACT, this.impactData);
        }
        if (data.transparency) {
          this.transparencyData = data.transparency;
          this.saveToStorage(STORAGE_KEYS.TRANSPARENCY, this.transparencyData);
        }
        if (data.team) {
          this.teamMembers = data.team;
          this.saveToStorage(STORAGE_KEYS.TEAM, this.teamMembers);
        }
        this.notify();
      }
    } catch {
      // offline / standalone mode fallback
    }
  }

  // --- GETTERS ---

  public getProfile(): AuthoritativeOrganizationProfile {
    return { ...this.profile };
  }

  public getImpactData(): CentralImpactData {
    return { ...this.impactData };
  }

  public getFinancialTransparency(): FinancialTransparencyData {
    return { ...this.transparencyData };
  }

  public getAllTeamMembers(): VerifiedTeamMember[] {
    return [...this.teamMembers];
  }

  /**
   * Only approved records are ever published publicly.
   */
  public getPublicApprovedTeam(): VerifiedTeamMember[] {
    return this.teamMembers.filter(m => m.approvalStatus === 'approved');
  }

  // --- UPDATERS (ADMIN CONTROLLED) ---

  public async updateProfile(updates: Partial<AuthoritativeOrganizationProfile>): Promise<AuthoritativeOrganizationProfile> {
    const nextProfile: AuthoritativeOrganizationProfile = {
      ...this.profile,
      ...updates,
      lastUpdatedDate: new Date().toISOString().split('T')[0]
    };

    await this.persistToServer('/api/ngo/authoritative-profile', { profile: nextProfile });

    this.profile = nextProfile;
    this.saveToStorage(STORAGE_KEYS.PROFILE, this.profile);
    this.notify();
    return this.profile;
  }

  public async updateImpactData(updates: Partial<CentralImpactData>): Promise<CentralImpactData> {
    const nextImpact: CentralImpactData = {
      ...this.impactData,
      ...updates,
      lastUpdatedDate: new Date().toISOString().split('T')[0]
    };

    await this.persistToServer('/api/ngo/impact-metrics', { impact: nextImpact });

    this.impactData = nextImpact;
    this.saveToStorage(STORAGE_KEYS.IMPACT, this.impactData);
    this.notify();
    return this.impactData;
  }

  public async updateFinancialTransparency(updates: Partial<FinancialTransparencyData>): Promise<FinancialTransparencyData> {
    const nextTransparency: FinancialTransparencyData = {
      ...this.transparencyData,
      ...updates,
      lastUpdatedDate: new Date().toISOString().split('T')[0]
    };

    await this.persistToServer('/api/ngo/financial-transparency', { transparency: nextTransparency });

    this.transparencyData = nextTransparency;
    this.saveToStorage(STORAGE_KEYS.TRANSPARENCY, this.transparencyData);
    this.notify();
    return this.transparencyData;
  }

  public async saveTeamMember(member: Partial<VerifiedTeamMember> & { name: string; designation: string }): Promise<VerifiedTeamMember> {
    const today = new Date().toISOString().split('T')[0];
    const nextTeam = [...this.teamMembers];
    let saved: VerifiedTeamMember;

    if (member.id) {
      const index = nextTeam.findIndex(m => m.id === member.id);
      if (index >= 0) {
        saved = {
          ...nextTeam[index],
          ...member,
          lastVerifiedDate: today
        };
        nextTeam[index] = saved;
      } else {
        saved = {
          id: member.id,
          name: member.name,
          designation: member.designation,
          category: member.category || 'operations',
          biography: member.biography || '',
          photographUrl: member.photographUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80',
          email: member.email,
          phone: member.phone,
          location: member.location || 'Ludhiana, Punjab',
          appointmentYear: member.appointmentYear || new Date().getFullYear(),
          approvalStatus: member.approvalStatus || 'pending_verification',
          lastVerifiedDate: today
        };
        nextTeam.push(saved);
      }
    } else {
      saved = {
        id: `team-${Date.now()}`,
        name: member.name,
        designation: member.designation,
        category: member.category || 'operations',
        biography: member.biography || '',
        photographUrl: member.photographUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80',
        email: member.email,
        phone: member.phone,
        location: member.location || 'Ludhiana, Punjab',
        appointmentYear: member.appointmentYear || new Date().getFullYear(),
        approvalStatus: member.approvalStatus || 'pending_verification',
        lastVerifiedDate: today
      };
      nextTeam.push(saved);
    }

    await this.persistToServer('/api/ngo/team', { team: nextTeam });

    this.teamMembers = nextTeam;
    this.saveToStorage(STORAGE_KEYS.TEAM, this.teamMembers);
    this.notify();
    return saved;
  }

  public async toggleTeamMemberApproval(id: string, newStatus: 'approved' | 'pending_verification' | 'archived'): Promise<void> {
    const exists = this.teamMembers.some(m => m.id === id);
    if (!exists) return;

    const today = new Date().toISOString().split('T')[0];
    const nextTeam = this.teamMembers.map(m =>
      m.id === id ? { ...m, approvalStatus: newStatus, lastVerifiedDate: today } : m
    );

    await this.persistToServer('/api/ngo/team', { team: nextTeam });

    this.teamMembers = nextTeam;
    this.saveToStorage(STORAGE_KEYS.TEAM, this.teamMembers);
    this.notify();
  }

  public async deleteTeamMember(id: string): Promise<void> {
    const nextTeam = this.teamMembers.filter(m => m.id !== id);
    await this.persistToServer('/api/ngo/team', { team: nextTeam });

    this.teamMembers = nextTeam;
    this.saveToStorage(STORAGE_KEYS.TEAM, this.teamMembers);
    this.notify();
  }
}

export const authoritativeOrgService = new AuthoritativeOrgService();
