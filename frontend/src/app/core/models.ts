export type SupplierStatus = 'ACTIVE' | 'INACTIVE';
export type RequisitionStatus = 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'ORDERED' | 'CLOSED';
export type QuotationStatus = 'RECEIVED' | 'ACCEPTED' | 'REJECTED';
export type PurchaseOrderStatus = 'DRAFT' | 'ISSUED' | 'PARTIALLY_RECEIVED' | 'RECEIVED' | 'CANCELLED';

export interface SupplierRequest {
  supplierCode: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string | null;
  city: string;
  status: SupplierStatus;
}
export interface Supplier extends SupplierRequest {
  supplierId: number;
}

export interface ProductRequest {
  sku: string;
  productName: string;
  description: string | null;
  unit: string;
  standardPrice: number | null;
  active: boolean;
}
export interface Product extends ProductRequest {
  productId: number;
  standardPrice: number;
}

export interface RequisitionRequest {
  requestDate: string;
  department: string;
  requestedBy: string;
  requiredDate: string;
  productId: number | null;
  quantity: number | null;
  estimatedPrice: number | null;
  remarks: string | null;
}
export interface Requisition extends RequisitionRequest {
  requisitionId: number;
  requestNumber: string;
  productId: number;
  productName: string;
  productSku: string;
  unit: string;
  quantity: number;
  estimatedPrice: number;
  estimatedTotal: number;
  status: RequisitionStatus;
  nextStatuses: RequisitionStatus[];
}

export interface QuotationRequest {
  quotationNumber: string;
  supplierId: number | null;
  requisitionId: number | null;
  quotationDate: string;
  validityDate: string;
  quotedAmount: number | null;
  deliveryDays: number | null;
}
export interface Quotation extends QuotationRequest {
  quotationId: number;
  supplierId: number;
  supplierName: string;
  requisitionId: number;
  requestNumber: string;
  productName: string;
  quantity: number;
  quotedAmount: number;
  deliveryDays: number;
  status: QuotationStatus;
  nextStatuses: QuotationStatus[];
}

export interface PurchaseOrderRequest {
  supplierId: number | null;
  requisitionId: number | null;
  quotationId: number | null;
  orderDate: string;
  expectedDeliveryDate: string;
  quantity: number | null;
  totalAmount: number | null;
}
export interface PurchaseOrder extends PurchaseOrderRequest {
  purchaseOrderId: number;
  poNumber: string;
  supplierId: number;
  supplierName: string;
  requisitionId: number;
  requestNumber: string;
  quotationNumber: string | null;
  productName: string;
  unit: string;
  quantity: number;
  totalAmount: number;
  status: PurchaseOrderStatus;
  delayed: boolean;
  nextStatuses: PurchaseOrderStatus[];
}

export interface Dashboard {
  openRequisitions: number;
  pendingQuotations: number;
  openOrders: number;
  outstandingOrderValue: number;
  requisitionsByStatus: Record<RequisitionStatus, number>;
  delayedOrders: PurchaseOrder[];
  upcomingDeliveries: PurchaseOrder[];
}

/** JSON error body sent by the Spring Boot API. */
export interface ApiError {
  status: number;
  error: string;
  message: string;
  path: string;
  fieldErrors: Record<string, string>;
}
