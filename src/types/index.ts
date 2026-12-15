export type ProductCategory = 
  | 'all'
  | 'vegetables'
  | 'fruits'
  | 'leafy'
  | 'exotic'
  | 'combos'
  | 'herbs';

export type UnitType = 'kg' | 'g' | 'pc' | 'bunch';

export interface ProductUnitOption {
  label: string; // e.g. "1 kg", "500 g", "1 bunch", "2 pcs"
  unit: UnitType;
  multiplier: number; // relative to base price unit
  price: number;
  mrp: number;
}

export interface Product {
  id: string;
  name: string;
  hindiName?: string;
  category: Exclude<ProductCategory, 'all'>;
  description: string;
  image: string;
  inStock: boolean;
  stockQuantity: number;
  isPopular?: boolean;
  isSeasonal?: boolean;
  isOrganic?: boolean;
  rating: number;
  reviewCount: number;
  origin: string;
  harvestTime?: string;
  allowedUnitTypes: UnitType[];
  defaultUnit: UnitType;
  unitOptions: ProductUnitOption[];
  nutrition?: {
    calories: string;
    vitamins: string;
    shelfLife: string;
  };
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  product: Product;
  selectedOption: ProductUnitOption;
  quantity: number; // number of selectedOption packs/units
}

export interface Address {
  id: string;
  type: 'home' | 'work' | 'other';
  name: string;
  phone: string;
  flat: string;
  area: string;
  landmark?: string;
  city: string;
  pincode: string;
  isDefault: boolean;
}

export type OrderStatus = 
  | 'placed'
  | 'confirmed'
  | 'packing'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface OrderItem {
  productId: string;
  productName: string;
  image: string;
  unitLabel: string;
  quantity: number;
  pricePerUnit: number;
  totalPrice: number;
}

export interface Order {
  id: string;
  displayId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: Address;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  packagingFee: number;
  discount: number;
  couponCode?: string;
  total: number;
  status: OrderStatus;
  deliverySlot: string;
  deliveryInstructions?: string;
  paymentMethod: 'cod' | 'upi' | 'card';
  paymentStatus: 'pending' | 'completed' | 'cash_on_delivery';
  createdAt: string;
  estimatedDelivery: string;
  statusHistory: {
    status: OrderStatus;
    timestamp: string;
    note: string;
  }[];
  deliveryPartner?: {
    name: string;
    phone: string;
    vehicleNumber: string;
  };
  feedback?: OrderFeedback;
}

export interface OrderFeedback {
  rating: number; // 1 to 5
  comment: string;
  tags?: string[];
  submittedAt: string;
}


export type AppRole = 'customer' | 'admin' | 'business' | 'developer';

export interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: AppRole;
  password?: string;
  addresses: Address[];
  joinedAt: string;
  permissions?: string[];
  status?: 'active' | 'suspended';
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrder: number;
  maxDiscount?: number;
  description: string;
}

export interface AppNotification {
  id: string;
  orderId: string;
  orderDisplayId: string;
  title: string;
  message: string;
  status: OrderStatus;
  timestamp: string;
  isRead: boolean;
  createdAt: number;
}

