import { AppNotification, Order, OrderStatus } from '../types';

const NOTIFICATIONS_STORAGE_KEY = 'nitin_fresh_notifications_v1';

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    orderId: 'ord-demo-001',
    orderDisplayId: 'NFV-84920',
    title: 'Out for Delivery 🚚',
    message: 'Ramesh Kumar has picked up your harvest basket on electric vehicle (HR-26-EV-9012).',
    status: 'out_for_delivery',
    timestamp: '15 mins ago',
    isRead: false,
    createdAt: Date.now() - 15 * 60 * 1000
  },
  {
    id: 'notif-2',
    orderId: 'ord-demo-001',
    orderDisplayId: 'NFV-84920',
    title: 'Quality Passed & Packed 🥦',
    message: 'Your farm harvest was weighed, ozone-cleaned, and sealed in breathable bags.',
    status: 'packing',
    timestamp: '45 mins ago',
    isRead: false,
    createdAt: Date.now() - 45 * 60 * 1000
  },
  {
    id: 'notif-3',
    orderId: 'ord-demo-001',
    orderDisplayId: 'NFV-84920',
    title: 'Order Confirmed ✓',
    message: 'Order confirmed and allocated to fulfillment hub for morning delivery.',
    status: 'confirmed',
    timestamp: '1 hr ago',
    isRead: true,
    createdAt: Date.now() - 60 * 60 * 1000
  }
];

export class NotificationService {
  private static listeners: Array<(notifications: AppNotification[]) => void> = [];

  static subscribe(listener: (notifications: AppNotification[]) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private static notifyListeners(): void {
    const list = this.getNotifications();
    this.listeners.forEach((l) => l(list));
  }

  static getNotifications(): AppNotification[] {
    try {
      const data = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.warn('Could not read notifications', e);
    }
    // Seed default notifications
    localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(INITIAL_NOTIFICATIONS));
    return INITIAL_NOTIFICATIONS;
  }

  static saveNotifications(notifications: AppNotification[]): void {
    try {
      localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(notifications));
      this.notifyListeners();
    } catch (e) {
      console.error('Could not save notifications', e);
    }
  }

  static notifyStatusChange(order: Order, newStatus: OrderStatus, customMessage?: string): AppNotification {
    const notifications = this.getNotifications();

    const titleMap: Record<OrderStatus, string> = {
      placed: 'Order Placed Successfully 🧺',
      confirmed: 'Order Confirmed by Store ✓',
      packing: 'Quality Inspected & Packed 🥦',
      out_for_delivery: 'Out for Delivery! 🚚',
      delivered: 'Order Delivered! 🎉',
      cancelled: 'Order Cancelled ⚠️'
    };

    const messageMap: Record<OrderStatus, string> = {
      placed: `Order ${order.displayId} has been placed and received by Nitin Fresh hub.`,
      confirmed: `Order ${order.displayId} has been confirmed. Fresh inventory reserved.`,
      packing: `Order ${order.displayId} has passed quality inspection and is packed in eco-bags.`,
      out_for_delivery: order.deliveryPartner
        ? `${order.deliveryPartner.name} is on the way with order ${order.displayId} (${order.deliveryPartner.vehicleNumber}).`
        : `Order ${order.displayId} is out for delivery with our courier partner.`,
      delivered: `Order ${order.displayId} was safely delivered at your doorstep. Enjoy farm freshness!`,
      cancelled: `Order ${order.displayId} has been cancelled.`
    };

    const newNotif: AppNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      orderId: order.id,
      orderDisplayId: order.displayId,
      title: titleMap[newStatus] || `Order ${order.displayId} Status Updated`,
      message: customMessage || messageMap[newStatus] || `Status updated to ${newStatus}.`,
      status: newStatus,
      timestamp: 'Just now',
      isRead: false,
      createdAt: Date.now()
    };

    notifications.unshift(newNotif);
    this.saveNotifications(notifications);
    return newNotif;
  }

  static markAsRead(notificationId: string): void {
    const notifications = this.getNotifications();
    const updated = notifications.map((n) =>
      n.id === notificationId ? { ...n, isRead: true } : n
    );
    this.saveNotifications(updated);
  }

  static markAllAsRead(): void {
    const notifications = this.getNotifications();
    const updated = notifications.map((n) => ({ ...n, isRead: true }));
    this.saveNotifications(updated);
  }

  static clearAll(): void {
    this.saveNotifications([]);
  }
}
