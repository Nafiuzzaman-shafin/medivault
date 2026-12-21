export type OrderStatus =
  | 'pending_rx'
  | 'pending'
  | 'approved'
  | 'ready_for_pickup'
  | 'completed'
  | 'rejected';

export type PrescriptionStatus = 'pending' | 'approved' | 'rejected';

export type InteractionSeverity = 'moderate' | 'major';

export interface Medicine {
  id: number;
  name: string;
  generic_name: string;
  brand: string;
  strength: string;
  category: string;
  price: number;
  stock_qty: number;
  low_stock_threshold: number;
  expiry_date: string;
  requires_prescription: boolean;
  image_url: string | null;
  description: string | null;
  created_at?: string;
  symptoms: string[];
  symptom_ids: number[];
  days_until_expiry: number;
  is_expired: boolean;
  is_expiring_soon: boolean;
  is_out_of_stock: boolean;
  is_low_stock: boolean;
}

export interface Symptom {
  id: number;
  name: string;
  medicine_count?: number;
}

export interface CartItem {
  medicineId: number;
  name: string;
  generic_name: string;
  brand: string;
  strength: string;
  price: number;
  stock_qty: number;
  requires_prescription: boolean;
  image_url: string | null;
  is_expired: boolean;
  quantity: number;
}

export interface DrugInteractionWarning {
  id: number;
  genericA: string;
  genericB: string;
  severity: InteractionSeverity;
  explanation: string;
  recommendation: string;
  source: 'cart' | 'history';
  cartMedicines: string[];
  historyMedicines: string[];
  relatedOrderIds: number[];
}

export interface DrugInteractionRule {
  id: number;
  generic_a: string;
  generic_b: string;
  severity: InteractionSeverity;
  explanation: string;
  recommendation: string;
}

export interface OrderItemDetail {
  id: number;
  order_id: number;
  medicine_id: number;
  quantity: number;
  unit_price: number;
  medicine_name: string;
  generic_name: string;
  strength: string;
  brand: string;
  image_url: string | null;
  requires_prescription: boolean;
}

export interface OrderPrescription {
  id: number;
  image_url: string;
  status: PrescriptionStatus;
  pharmacist_note: string | null;
  reviewed_at: string | null;
}

export interface Order {
  id: number;
  user_id: number;
  status: OrderStatus;
  total_price: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
  prescription: OrderPrescription | null;
  items: OrderItemDetail[];
  customer?: {
    name: string;
    email: string;
    phone: string | null;
  };
}

export interface NotificationItem {
  id: number;
  order_id: number | null;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface AdminPrescription {
  id: number;
  order_id: number;
  user_id: number;
  image_url: string;
  status: PrescriptionStatus;
  pharmacist_note: string | null;
  reviewed_at: string | null;
  created_at: string;
  reviewer_name: string | null;
  order_status: OrderStatus;
  total_price: number;
  medicines_summary: string;
  customer: {
    name: string;
    email: string;
    phone: string | null;
  };
}

export interface AdminDashboardData {
  counts: {
    totalMedicines: number;
    lowStock: number;
    outOfStock: number;
    expiringSoon: number;
    expired: number;
    pendingRx: number;
    pendingRxOrders: number;
    activeOrders: number;
    completedOrders: number;
    totalOrders: number;
    completedRevenue: number;
    interactionRules: number;
  };
  alerts: {
    lowStock: Medicine[];
    outOfStock: Medicine[];
    expiringSoon: Medicine[];
    expired: Medicine[];
  };
  recentOrders: {
    id: number;
    status: OrderStatus;
    total_price: number;
    created_at: string;
    customer_name: string;
    customer_email: string;
  }[];
}
