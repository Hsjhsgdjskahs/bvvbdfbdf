export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  imageUrls: string[];
  videoUrl?: string;
  category: string;
  metaDescription: string;
  isEngravable?: boolean;
}

export interface Review {
  id: string;
  productId: string;
  author: string;
  rating: number; // 1-5
  comment: string;
  date: string; // ISO string
}

export enum OrderStatus {
  Pending = 'Pending',
  Shipped = 'Shipped',
  Delivered = 'Delivered',
  Cancelled = 'Cancelled'
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  customerName: string;
  date: string; // ISO string
  items: OrderItem[];
  total: number;
  status: OrderStatus;
}

export interface ReviewSummary {
  summary: string;
  pros: string[];
  cons: string[];
}

export interface SocialMediaPost {
    post: string;
    hashtags: string;
}

export interface CustomerPersona {
    name: string;
    description: string;
    topCategories: string[];
}

export interface FAQ {
    question: string;
    answer: string;
}

export interface Story {
  id: string;
  productId: string;
  imageUrl: string;
  previewImageUrl: string;
  title: string;
  productName: string;
}
