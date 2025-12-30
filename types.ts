
export enum UserRole {
  SELLER = 'seller',
  BUYER = 'buyer'
}

export enum Language {
  ENGLISH = 'en',
  FRENCH = 'fr',
  ARABIC = 'ar'
}

export interface User {
  uid: string;
  email: string;
  fullName?: string;
  dateOfBirth?: string;
  role: UserRole;
  city: string;
  lat?: number;
  lng?: number;
  createdAt: number;
}

export interface Product {
  id: string;
  sellerId: string;
  title: string;
  price: number;
  description: string;
  category: string;
  city: string;
  stockQty: number;
  views: number;
  purchaseCount: number;
  imageUrls: string[];
  createdAt: number;
}

export interface CartItem {
  productId: string;
  qty: number;
  priceAtAdd: number;
}

export interface Cart {
  buyerId: string;
  items: CartItem[];
  updatedAt: number;
}

export interface AppState {
  currentUser: User | null;
  products: Product[];
  cart: Cart | null;
  selectedCity: string | null;
  language: Language;
  isInitialLoad: boolean;
}
