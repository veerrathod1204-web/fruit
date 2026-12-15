import { User, Address, AppRole } from '../types';

const USERS_STORAGE_KEY = 'nitin_fresh_accounts_v3';
const ACTIVE_ROLE_STORAGE_KEY = 'nitin_fresh_active_role_v3';
const ACTIVE_USER_ID_STORAGE_KEY = 'nitin_fresh_active_user_id_v3';

export const INITIAL_ACCOUNTS: User[] = [
  {
    id: 'user-cust-1',
    name: 'Veer Rathod (Customer)',
    phone: '+91 98765 43210',
    email: 'customer@nitinfresh.com',
    role: 'customer',
    password: 'customer2026',
    status: 'active',
    joinedAt: 'January 2026',
    permissions: ['place_orders', 'view_orders', 'manage_addresses', 'view_wishlist'],
    addresses: [
      {
        id: 'addr-1',
        type: 'home',
        name: 'Veer Rathod',
        phone: '+91 98765 43210',
        flat: 'Flat 402, Green Valley Apartments',
        area: 'Sector 14, MG Road',
        landmark: 'Near City Central Park',
        city: 'Gurugram',
        pincode: '122001',
        isDefault: true
      },
      {
        id: 'addr-2',
        type: 'work',
        name: 'Veer Rathod (Office)',
        phone: '+91 98765 43210',
        flat: 'Cyber City, Tower B, 6th Floor',
        area: 'DLF Phase 2',
        landmark: 'Opposite Metro Pillar 42',
        city: 'Gurugram',
        pincode: '122002',
        isDefault: false
      }
    ]
  },
  {
    id: 'user-biz-1',
    name: 'Nitin Makwana',
    phone: '+91 98888 23456',
    email: 'nitin@nitinfresh.com',
    role: 'business',
    password: 'nitin2026',
    status: 'active',
    joinedAt: 'November 2025',
    permissions: [
      'manage_team_access',
      'delegate_roles',
      'change_passwords',
      'view_financial_analytics',
      'switch_to_admin',
      'switch_to_customer'
    ],
    addresses: []
  },
  {
    id: 'user-dev-1',
    name: 'Veer',
    phone: '+91 97777 34567',
    email: 'veer@nitinfresh.com',
    role: 'developer',
    password: 'dev2026',
    status: 'active',
    joinedAt: 'October 2025',
    permissions: [
      'super_admin',
      'access_all_accounts',
      'impersonate_any_role',
      'supabase_diagnostics',
      'system_logs',
      'purge_database',
      'export_data'
    ],
    addresses: []
  },
  {
    id: 'user-admin-1',
    name: 'Store Operations Admin',
    phone: '+91 99999 12345',
    email: 'admin@nitinfresh.com',
    role: 'admin',
    password: 'farmfresh2026',
    status: 'active',
    joinedAt: 'December 2025',
    permissions: ['manage_products', 'update_inventory', 'fulfill_orders', 'assign_riders'],
    addresses: []
  }
];

export class AuthService {
  private static getStoredAccounts(): User[] {
    try {
      const data = localStorage.getItem(USERS_STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length >= INITIAL_ACCOUNTS.length) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Could not read stored accounts', e);
    }
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(INITIAL_ACCOUNTS));
    return INITIAL_ACCOUNTS;
  }

  private static saveAccounts(accounts: User[]): void {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(accounts));
    } catch (e) {
      console.error('Could not save accounts', e);
    }
  }

  static getAllAccounts(): User[] {
    return this.getStoredAccounts();
  }

  static getAccountById(id: string): User | null {
    const list = this.getStoredAccounts();
    return list.find((u) => u.id === id) || null;
  }

  static getAccountByEmail(email: string): User | null {
    const list = this.getStoredAccounts();
    return list.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
  }

  // Return current role. Fresh downloads/visits always start exclusively in User ('customer') view.
  static getCurrentRole(): AppRole {
    try {
      const sessionRole = sessionStorage.getItem(ACTIVE_ROLE_STORAGE_KEY) as AppRole;
      if (sessionRole === 'business' || sessionRole === 'developer' || sessionRole === 'admin') {
        return sessionRole;
      }
    } catch {
      // ignore
    }
    return 'customer';
  }

  static setRole(role: AppRole) {
    try {
      sessionStorage.setItem(ACTIVE_ROLE_STORAGE_KEY, role);
      localStorage.setItem(ACTIVE_ROLE_STORAGE_KEY, role);
    } catch {
      // ignore
    }
    const accounts = this.getStoredAccounts();
    const userForRole = accounts.find((u) => u.role === role);
    if (userForRole) {
      try {
        sessionStorage.setItem(ACTIVE_USER_ID_STORAGE_KEY, userForRole.id);
        localStorage.setItem(ACTIVE_USER_ID_STORAGE_KEY, userForRole.id);
      } catch {
        // ignore
      }
    }
  }

  static logoutToCustomer(): User {
    this.setRole('customer');
    const customer = this.getCustomerUser();
    this.setActiveUserId(customer.id);
    return customer;
  }

  // Unified credential login:
  // - "Nitin Makwana" + password -> logs in to Business View
  // - "Veer" + password -> logs in to Developer View
  static loginWithCredentials(
    nameOrEmail: string,
    pass: string
  ): { success: boolean; user?: User; role?: AppRole; error?: string } {
    const clean = nameOrEmail.trim().toLowerCase();
    const cleanPass = pass.trim();
    const accounts = this.getStoredAccounts();

    if (!clean) {
      return { success: false, error: 'Please enter your name or email.' };
    }

    if (!cleanPass) {
      return { success: false, error: 'Please enter your account password.' };
    }

    // 1. Nitin Makwana -> Business View (Only this password: nitin2026)
    if (
      clean === 'nitin makwana' ||
      clean === 'nitin' ||
      clean === 'nitin@nitinfresh.com' ||
      clean === 'business@nitinfresh.com'
    ) {
      const bizAcc = accounts.find((a) => a.role === 'business') || accounts.find((a) => a.name.toLowerCase().includes('nitin'));
      if (bizAcc) {
        if (cleanPass === 'nitin2026') {
          this.setActiveUserId(bizAcc.id);
          this.setRole('business');
          return { success: true, user: bizAcc, role: 'business' };
        } else {
          return {
            success: false,
            error: 'Invalid password. Access denied.'
          };
        }
      }
    }

    // 2. Veer -> Developer View (Only this password: dev2026)
    if (
      clean === 'veer' ||
      clean === 'veer rathod' ||
      clean === 'veer@nitinfresh.com' ||
      clean === 'dev@nitinfresh.com'
    ) {
      const devAcc = accounts.find((a) => a.role === 'developer') || accounts.find((a) => a.name.toLowerCase() === 'veer');
      if (devAcc) {
        if (cleanPass === 'dev2026') {
          this.setActiveUserId(devAcc.id);
          this.setRole('developer');
          return { success: true, user: devAcc, role: 'developer' };
        } else {
          return {
            success: false,
            error: 'Invalid password. Access denied.'
          };
        }
      }
    }

    // 3. Admin -> Store Operations Admin View
    if (
      clean === 'admin' ||
      clean === 'admin@nitinfresh.com' ||
      clean === 'store operations admin'
    ) {
      const adminAcc = accounts.find((a) => a.role === 'admin');
      if (adminAcc) {
        if (cleanPass === adminAcc.password || cleanPass === 'farmfresh2026' || cleanPass === 'admin2026') {
          this.setActiveUserId(adminAcc.id);
          this.setRole('admin');
          return { success: true, user: adminAcc, role: 'admin' };
        } else {
          return {
            success: false,
            error: 'Incorrect password for Admin account.'
          };
        }
      }
    }

    // 4. Match any other existing account
    const matched = accounts.find(
      (u) =>
        u.name.toLowerCase() === clean ||
        u.email.toLowerCase() === clean ||
        u.name.toLowerCase().includes(clean)
    );

    if (matched) {
      if (matched.password && matched.password !== cleanPass) {
        return {
          success: false,
          error: `Incorrect password for ${matched.name}.`
        };
      }
      this.setActiveUserId(matched.id);
      this.setRole(matched.role);
      return { success: true, user: matched, role: matched.role };
    }

    return {
      success: false,
      error: `No registered account found with name or email "${nameOrEmail}". Try "Nitin Makwana" or "Veer".`
    };
  }

  static getActiveUser(): User {
    const activeId = sessionStorage.getItem(ACTIVE_USER_ID_STORAGE_KEY) || localStorage.getItem(ACTIVE_USER_ID_STORAGE_KEY);
    const accounts = this.getStoredAccounts();
    if (activeId) {
      const found = accounts.find((u) => u.id === activeId);
      if (found) return found;
    }
    const currentRole = this.getCurrentRole();
    const roleUser = accounts.find((u) => u.role === currentRole);
    return roleUser || accounts[0];
  }

  static getCustomerUser(): User {
    const accounts = this.getStoredAccounts();
    return accounts.find((u) => u.role === 'customer') || accounts[0];
  }

  static setActiveUserId(id: string): void {
    localStorage.setItem(ACTIVE_USER_ID_STORAGE_KEY, id);
    const user = this.getAccountById(id);
    if (user) {
      this.setRole(user.role);
    }
  }

  // Create new user / staff member (Business & Developer action)
  static createAccount(newUserData: Omit<User, 'id' | 'joinedAt'>): User {
    const accounts = this.getStoredAccounts();
    const newUser: User = {
      ...newUserData,
      id: `user-${Date.now()}`,
      joinedAt: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      status: 'active',
      addresses: newUserData.addresses || []
    };
    accounts.push(newUser);
    this.saveAccounts(accounts);
    return newUser;
  }

  // Update existing user (Business can update name, password, role, status)
  static updateAccount(id: string, updates: Partial<User>): User {
    const accounts = this.getStoredAccounts();
    const idx = accounts.findIndex((u) => u.id === id);
    if (idx === -1) {
      throw new Error(`Account ${id} not found`);
    }
    const updated = { ...accounts[idx], ...updates };
    accounts[idx] = updated;
    this.saveAccounts(accounts);
    return updated;
  }

  // Delete user (Developer action)
  static deleteAccount(id: string): boolean {
    const accounts = this.getStoredAccounts();
    const filtered = accounts.filter((u) => u.id !== id);
    this.saveAccounts(filtered);
    return true;
  }

  // Reset to initial demo accounts
  static resetAccounts(): User[] {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(INITIAL_ACCOUNTS));
    return INITIAL_ACCOUNTS;
  }

  // Customer addresses
  static addAddress(address: Omit<Address, 'id'>): Address {
    const customer = this.getCustomerUser();
    const newAddress: Address = {
      ...address,
      id: `addr-${Date.now()}`
    };

    if (newAddress.isDefault) {
      customer.addresses.forEach((a) => (a.isDefault = false));
    }

    customer.addresses.push(newAddress);
    this.updateAccount(customer.id, { addresses: customer.addresses });
    return newAddress;
  }

  static deleteAddress(addressId: string): void {
    const customer = this.getCustomerUser();
    customer.addresses = customer.addresses.filter((a) => a.id !== addressId);
    if (customer.addresses.length > 0 && !customer.addresses.some((a) => a.isDefault)) {
      customer.addresses[0].isDefault = true;
    }
    this.updateAccount(customer.id, { addresses: customer.addresses });
  }

  static setDefaultAddress(addressId: string): void {
    const customer = this.getCustomerUser();
    customer.addresses.forEach((a) => {
      a.isDefault = a.id === addressId;
    });
    this.updateAccount(customer.id, { addresses: customer.addresses });
  }
}
