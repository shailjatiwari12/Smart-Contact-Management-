export interface User {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  about: string;
  createdAt: string;
}

export interface Contact {
  id: string;
  userId: string;
  name: string;
  email: string;
  phoneNumber: string;
  address: string;
  description: string;
  favourite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ContactInput {
  name: string;
  email: string;
  phoneNumber: string;
  address: string;
  description: string;
  favourite: boolean;
}

export interface DashboardStats {
  totalContacts: number;
  favouriteContacts: number;
  withAddress: number;
  recentContacts: Contact[];
}

export type ViewRoute =
  | 'dashboard'
  | 'contacts'
  | 'add'
  | 'edit'
  | 'detail'
  | 'profile'
  | 'spring-source';
