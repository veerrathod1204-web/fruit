import { Order, OrderStatus, Address, CartItem, OrderItem, OrderFeedback } from '../types';
import { NotificationService } from './notificationService';

const ORDERS_STORAGE_KEY = 'nitin_fresh_orders_v2';

const INITIAL_SAMPLE_ORDERS: Order[] = [
  // Current Month (October 2026)
  {
    id: 'ord-demo-001',
    displayId: 'NFV-84920',
    customerId: 'cust-veer-1',
    customerName: 'Veer Rathod',
    customerPhone: '+91 98765 43210',
    deliveryAddress: {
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
    items: [
      {
        productId: 'prod-tomato-hybrid',
        productName: 'Fresh Hybrid Tomato',
        image: 'https://images.unsplash.com/photo-1546470427-e26264be0b11?auto=format&fit=crop&w=400&q=80',
        unitLabel: '1 kg',
        quantity: 1,
        pricePerUnit: 40,
        totalPrice: 40
      },
      {
        productId: 'prod-palak-leafy',
        productName: 'Hydroponic Tender Spinach (Palak)',
        image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=400&q=80',
        unitLabel: '2 Bunches (~500g)',
        quantity: 1,
        pricePerUnit: 38,
        totalPrice: 38
      },
      {
        productId: 'prod-potato-fresh',
        productName: 'Fresh Farm Potatoes (Aloo)',
        image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=400&q=80',
        unitLabel: '2 kg Saver Bag',
        quantity: 1,
        pricePerUnit: 65,
        totalPrice: 65
      }
    ],
    subtotal: 143,
    deliveryFee: 30,
    packagingFee: 5,
    discount: 0,
    total: 178,
    status: 'out_for_delivery',
    deliverySlot: 'Today, 6:00 AM - 9:00 AM',
    deliveryInstructions: 'Ring doorbell twice. Keep in delivery basket if not answering.',
    paymentMethod: 'upi',
    paymentStatus: 'completed',
    createdAt: new Date('2026-10-19T06:30:00.000Z').toISOString(),
    estimatedDelivery: 'In 25-35 minutes',
    statusHistory: [
      {
        status: 'placed',
        timestamp: new Date('2026-10-19T06:30:00.000Z').toISOString(),
        note: 'Order received and logged in Nitin Fresh queue.'
      },
      {
        status: 'confirmed',
        timestamp: new Date('2026-10-19T06:40:00.000Z').toISOString(),
        note: 'Confirmed by Nitin Fresh distribution hub.'
      },
      {
        status: 'packing',
        timestamp: new Date('2026-10-19T06:55:00.000Z').toISOString(),
        note: 'Fresh farm harvest weighed, ozone cleaned, and packed in breathable eco-bags.'
      },
      {
        status: 'out_for_delivery',
        timestamp: new Date('2026-10-19T07:15:00.000Z').toISOString(),
        note: 'Assigned to delivery partner Ramesh (Electric 2-Wheeler).'
      }
    ],
    deliveryPartner: {
      name: 'Ramesh Kumar',
      phone: '+91 98111 22334',
      vehicleNumber: 'HR-26-EV-9012'
    }
  },
  {
    id: 'ord-demo-002',
    displayId: 'NFV-84812',
    customerId: 'cust-veer-1',
    customerName: 'Veer Rathod',
    customerPhone: '+91 98765 43210',
    deliveryAddress: {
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
    items: [
      {
        productId: 'prod-combo-kitchen-essentials',
        productName: 'Weekly Kitchen Staples Basket',
        image: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=400&q=80',
        unitLabel: '1 Full Kitchen Basket (~5.4 kg)',
        quantity: 1,
        pricePerUnit: 219,
        totalPrice: 219
      },
      {
        productId: 'prod-apple-shimla',
        productName: 'Royal Delicious Apple (Shimla)',
        image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=400&q=80',
        unitLabel: '1 kg (~7-8 Apples)',
        quantity: 1,
        pricePerUnit: 180,
        totalPrice: 180
      }
    ],
    subtotal: 399,
    deliveryFee: 0,
    packagingFee: 5,
    discount: 50,
    couponCode: 'FIRST50',
    total: 354,
    status: 'delivered',
    deliverySlot: 'Oct 12, 5:00 PM - 8:00 PM',
    paymentMethod: 'cod',
    paymentStatus: 'cash_on_delivery',
    createdAt: new Date('2026-10-12T16:20:00.000Z').toISOString(),
    estimatedDelivery: 'Delivered',
    statusHistory: [
      {
        status: 'placed',
        timestamp: new Date('2026-10-12T16:20:00.000Z').toISOString(),
        note: 'Order placed by customer.'
      },
      {
        status: 'delivered',
        timestamp: new Date('2026-10-12T18:10:00.000Z').toISOString(),
        note: 'Handed over at doorstep with verified produce.'
      }
    ],
    feedback: {
      rating: 5,
      comment: 'Super fresh kitchen staples! The Shimla apples were crisp and sweet, and the basket was packed immaculately in breathable eco-bags.',
      tags: ['🥬 Super Crisp Greens', '🌱 100% Eco Packaging', '⚡ 90-Min On-Time'],
      submittedAt: new Date('2026-10-12T18:30:00.000Z').toISOString()
    }
  },
  {
    id: 'ord-demo-003',
    displayId: 'NFV-84110',
    customerId: 'cust-veer-1',
    customerName: 'Veer Rathod',
    customerPhone: '+91 98765 43210',
    deliveryAddress: {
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
    items: [
      {
        productId: 'prod-pomegranate-kandhari',
        productName: 'Kandhari Anar (Pomegranate)',
        image: 'https://images.unsplash.com/photo-1541344999736-83eca272f6fc?auto=format&fit=crop&w=400&q=80',
        unitLabel: '1 kg (~4-5 Pieces)',
        quantity: 1,
        pricePerUnit: 170,
        totalPrice: 170
      },
      {
        productId: 'prod-bell-pepper-trio',
        productName: 'Tri-Color Bell Peppers (Shimla Mirch)',
        image: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?auto=format&fit=crop&w=400&q=80',
        unitLabel: '3 Pieces (Red + Yellow + Green)',
        quantity: 1,
        pricePerUnit: 85,
        totalPrice: 85
      },
      {
        productId: 'prod-coriander-fresh',
        productName: 'Fresh Coriander (Dhaniya Patta)',
        image: 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=400&q=80',
        unitLabel: '2 Bunches (~200g)',
        quantity: 1,
        pricePerUnit: 22,
        totalPrice: 22
      }
    ],
    subtotal: 277,
    deliveryFee: 30,
    packagingFee: 5,
    discount: 0,
    total: 312,
    status: 'delivered',
    deliverySlot: 'Oct 04, 6:00 AM - 9:00 AM',
    paymentMethod: 'upi',
    paymentStatus: 'completed',
    createdAt: new Date('2026-10-04T08:15:00.000Z').toISOString(),
    estimatedDelivery: 'Delivered',
    statusHistory: [
      { status: 'placed', timestamp: '2026-10-04T08:15:00.000Z', note: 'Order placed' },
      { status: 'delivered', timestamp: '2026-10-04T09:10:00.000Z', note: 'Delivered' }
    ]
  },

  // September 2026 Orders
  {
    id: 'ord-demo-004',
    displayId: 'NFV-83204',
    customerId: 'cust-veer-1',
    customerName: 'Veer Rathod',
    customerPhone: '+91 98765 43210',
    deliveryAddress: {
      id: 'addr-1',
      type: 'home',
      name: 'Veer Rathod',
      phone: '+91 98765 43210',
      flat: 'Flat 402, Green Valley Apartments',
      area: 'Sector 14, MG Road',
      city: 'Gurugram',
      pincode: '122001',
      isDefault: true
    },
    items: [
      {
        productId: 'prod-combo-kitchen-essentials',
        productName: 'Weekly Kitchen Staples Basket',
        image: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=400&q=80',
        unitLabel: '1 Full Kitchen Basket (~5.4 kg)',
        quantity: 2,
        pricePerUnit: 219,
        totalPrice: 438
      },
      {
        productId: 'prod-apple-shimla',
        productName: 'Royal Delicious Apple (Shimla)',
        image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=400&q=80',
        unitLabel: '2 kg Box',
        quantity: 1,
        pricePerUnit: 345,
        totalPrice: 345
      }
    ],
    subtotal: 783,
    deliveryFee: 0,
    packagingFee: 5,
    discount: 100,
    couponCode: 'NITINFRESH',
    total: 688,
    status: 'delivered',
    deliverySlot: 'Sep 26, 6:00 AM - 9:00 AM',
    paymentMethod: 'upi',
    paymentStatus: 'completed',
    createdAt: new Date('2026-09-26T07:10:00.000Z').toISOString(),
    estimatedDelivery: 'Delivered',
    statusHistory: [
      { status: 'placed', timestamp: '2026-09-26T07:10:00.000Z', note: 'Order placed' },
      { status: 'delivered', timestamp: '2026-09-26T08:30:00.000Z', note: 'Delivered' }
    ]
  },
  {
    id: 'ord-demo-005',
    displayId: 'NFV-82550',
    customerId: 'cust-veer-1',
    customerName: 'Veer Rathod',
    customerPhone: '+91 98765 43210',
    deliveryAddress: {
      id: 'addr-1',
      type: 'home',
      name: 'Veer Rathod',
      phone: '+91 98765 43210',
      flat: 'Flat 402, Green Valley Apartments',
      area: 'Sector 14, MG Road',
      city: 'Gurugram',
      pincode: '122001',
      isDefault: true
    },
    items: [
      {
        productId: 'prod-combo-detox-greens',
        productName: 'Morning Detox Green Smoothie Combo',
        image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=400&q=80',
        unitLabel: '1 Detox Kit (Serves 4)',
        quantity: 2,
        pricePerUnit: 149,
        totalPrice: 298
      },
      {
        productId: 'prod-broccoli-exotic',
        productName: 'Fresh Exotic Broccoli',
        image: 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?auto=format&fit=crop&w=400&q=80',
        unitLabel: '2 Heads Value Pack',
        quantity: 1,
        pricePerUnit: 120,
        totalPrice: 120
      }
    ],
    subtotal: 418,
    deliveryFee: 0,
    packagingFee: 5,
    discount: 50,
    couponCode: 'FIRST50',
    total: 373,
    status: 'delivered',
    deliverySlot: 'Sep 15, 6:00 AM - 9:00 AM',
    paymentMethod: 'upi',
    paymentStatus: 'completed',
    createdAt: new Date('2026-09-15T08:00:00.000Z').toISOString(),
    estimatedDelivery: 'Delivered',
    statusHistory: [
      { status: 'placed', timestamp: '2026-09-15T08:00:00.000Z', note: 'Order placed' },
      { status: 'delivered', timestamp: '2026-09-15T09:00:00.000Z', note: 'Delivered' }
    ]
  },
  {
    id: 'ord-demo-006',
    displayId: 'NFV-81990',
    customerId: 'cust-veer-1',
    customerName: 'Veer Rathod',
    customerPhone: '+91 98765 43210',
    deliveryAddress: {
      id: 'addr-1',
      type: 'home',
      name: 'Veer Rathod',
      phone: '+91 98765 43210',
      flat: 'Flat 402, Green Valley Apartments',
      area: 'Sector 14, MG Road',
      city: 'Gurugram',
      pincode: '122001',
      isDefault: true
    },
    items: [
      {
        productId: 'prod-tomato-hybrid',
        productName: 'Fresh Hybrid Tomato',
        image: 'https://images.unsplash.com/photo-1546470427-e26264be0b11?auto=format&fit=crop&w=400&q=80',
        unitLabel: '2 kg Value Pack',
        quantity: 1,
        pricePerUnit: 76,
        totalPrice: 76
      },
      {
        productId: 'prod-onion-red',
        productName: 'Premium Red Onion (Nashik Pyaz)',
        image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=400&q=80',
        unitLabel: '2 kg Pack',
        quantity: 1,
        pricePerUnit: 72,
        totalPrice: 72
      },
      {
        productId: 'prod-potato-fresh',
        productName: 'Fresh Farm Potatoes (Aloo)',
        image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=400&q=80',
        unitLabel: '5 kg Family Sack',
        quantity: 1,
        pricePerUnit: 155,
        totalPrice: 155
      }
    ],
    subtotal: 303,
    deliveryFee: 0,
    packagingFee: 5,
    discount: 0,
    total: 308,
    status: 'delivered',
    deliverySlot: 'Sep 05, 5:00 PM - 8:00 PM',
    paymentMethod: 'cod',
    paymentStatus: 'cash_on_delivery',
    createdAt: new Date('2026-09-05T17:15:00.000Z').toISOString(),
    estimatedDelivery: 'Delivered',
    statusHistory: [
      { status: 'placed', timestamp: '2026-09-05T17:15:00.000Z', note: 'Order placed' },
      { status: 'delivered', timestamp: '2026-09-05T18:45:00.000Z', note: 'Delivered' }
    ]
  },

  // August 2026 Orders
  {
    id: 'ord-demo-007',
    displayId: 'NFV-80430',
    customerId: 'cust-veer-1',
    customerName: 'Veer Rathod',
    customerPhone: '+91 98765 43210',
    deliveryAddress: {
      id: 'addr-1',
      type: 'home',
      name: 'Veer Rathod',
      phone: '+91 98765 43210',
      flat: 'Flat 402, Green Valley Apartments',
      area: 'Sector 14, MG Road',
      city: 'Gurugram',
      pincode: '122001',
      isDefault: true
    },
    items: [
      {
        productId: 'prod-apple-shimla',
        productName: 'Royal Delicious Apple (Shimla)',
        image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=400&q=80',
        unitLabel: '2 kg Box',
        quantity: 1,
        pricePerUnit: 345,
        totalPrice: 345
      },
      {
        productId: 'prod-banana-robusta',
        productName: 'Fresh Robusta Bananas (Kela)',
        image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=400&q=80',
        unitLabel: '12 Pieces (1 Dozen)',
        quantity: 2,
        pricePerUnit: 65,
        totalPrice: 130
      },
      {
        productId: 'prod-pomegranate-kandhari',
        productName: 'Kandhari Anar (Pomegranate)',
        image: 'https://images.unsplash.com/photo-1541344999736-83eca272f6fc?auto=format&fit=crop&w=400&q=80',
        unitLabel: '1 kg (~4-5 Pieces)',
        quantity: 1,
        pricePerUnit: 170,
        totalPrice: 170
      }
    ],
    subtotal: 645,
    deliveryFee: 0,
    packagingFee: 5,
    discount: 75,
    couponCode: 'SUPERGREEN',
    total: 575,
    status: 'delivered',
    deliverySlot: 'Aug 22, 6:00 AM - 9:00 AM',
    paymentMethod: 'upi',
    paymentStatus: 'completed',
    createdAt: new Date('2026-08-22T06:30:00.000Z').toISOString(),
    estimatedDelivery: 'Delivered',
    statusHistory: [
      { status: 'placed', timestamp: '2026-08-22T06:30:00.000Z', note: 'Order placed' },
      { status: 'delivered', timestamp: '2026-08-22T08:00:00.000Z', note: 'Delivered' }
    ]
  },
  {
    id: 'ord-demo-008',
    displayId: 'NFV-79520',
    customerId: 'cust-veer-1',
    customerName: 'Veer Rathod',
    customerPhone: '+91 98765 43210',
    deliveryAddress: {
      id: 'addr-1',
      type: 'home',
      name: 'Veer Rathod',
      phone: '+91 98765 43210',
      flat: 'Flat 402, Green Valley Apartments',
      area: 'Sector 14, MG Road',
      city: 'Gurugram',
      pincode: '122001',
      isDefault: true
    },
    items: [
      {
        productId: 'prod-combo-kitchen-essentials',
        productName: 'Weekly Kitchen Staples Basket',
        image: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=400&q=80',
        unitLabel: '1 Full Kitchen Basket (~5.4 kg)',
        quantity: 1,
        pricePerUnit: 219,
        totalPrice: 219
      },
      {
        productId: 'prod-bhindi-ladyfinger',
        productName: 'Tender Lady Finger (Bhindi)',
        image: 'https://images.unsplash.com/photo-1525607551316-4a8e16d1f9ba?auto=format&fit=crop&w=400&q=80',
        unitLabel: '500 g',
        quantity: 2,
        pricePerUnit: 30,
        totalPrice: 60
      },
      {
        productId: 'prod-cauliflower-fresh',
        productName: 'Snow White Cauliflower (Gobhi)',
        image: 'https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?auto=format&fit=crop&w=400&q=80',
        unitLabel: '2 Pieces Pack',
        quantity: 1,
        pricePerUnit: 60,
        totalPrice: 60
      }
    ],
    subtotal: 339,
    deliveryFee: 0,
    packagingFee: 5,
    discount: 0,
    total: 344,
    status: 'delivered',
    deliverySlot: 'Aug 08, 6:00 AM - 9:00 AM',
    paymentMethod: 'upi',
    paymentStatus: 'completed',
    createdAt: new Date('2026-08-08T07:20:00.000Z').toISOString(),
    estimatedDelivery: 'Delivered',
    statusHistory: [
      { status: 'placed', timestamp: '2026-08-08T07:20:00.000Z', note: 'Order placed' },
      { status: 'delivered', timestamp: '2026-08-08T08:45:00.000Z', note: 'Delivered' }
    ]
  },

  // July 2026 Orders
  {
    id: 'ord-demo-009',
    displayId: 'NFV-78100',
    customerId: 'cust-veer-1',
    customerName: 'Veer Rathod',
    customerPhone: '+91 98765 43210',
    deliveryAddress: {
      id: 'addr-1',
      type: 'home',
      name: 'Veer Rathod',
      phone: '+91 98765 43210',
      flat: 'Flat 402, Green Valley Apartments',
      area: 'Sector 14, MG Road',
      city: 'Gurugram',
      pincode: '122001',
      isDefault: true
    },
    items: [
      {
        productId: 'prod-combo-kitchen-essentials',
        productName: 'Weekly Kitchen Staples Basket',
        image: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=400&q=80',
        unitLabel: '1 Full Kitchen Basket (~5.4 kg)',
        quantity: 2,
        pricePerUnit: 219,
        totalPrice: 438
      },
      {
        productId: 'prod-palak-leafy',
        productName: 'Hydroponic Tender Spinach (Palak)',
        image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=400&q=80',
        unitLabel: '3 Bunches Family (~750g)',
        quantity: 1,
        pricePerUnit: 54,
        totalPrice: 54
      }
    ],
    subtotal: 492,
    deliveryFee: 0,
    packagingFee: 5,
    discount: 50,
    couponCode: 'FIRST50',
    total: 447,
    status: 'delivered',
    deliverySlot: 'Jul 24, 6:00 AM - 9:00 AM',
    paymentMethod: 'upi',
    paymentStatus: 'completed',
    createdAt: new Date('2026-07-24T06:50:00.000Z').toISOString(),
    estimatedDelivery: 'Delivered',
    statusHistory: [
      { status: 'placed', timestamp: '2026-07-24T06:50:00.000Z', note: 'Order placed' },
      { status: 'delivered', timestamp: '2026-07-24T08:10:00.000Z', note: 'Delivered' }
    ]
  },
  {
    id: 'ord-demo-010',
    displayId: 'NFV-77220',
    customerId: 'cust-veer-1',
    customerName: 'Veer Rathod',
    customerPhone: '+91 98765 43210',
    deliveryAddress: {
      id: 'addr-1',
      type: 'home',
      name: 'Veer Rathod',
      phone: '+91 98765 43210',
      flat: 'Flat 402, Green Valley Apartments',
      area: 'Sector 14, MG Road',
      city: 'Gurugram',
      pincode: '122001',
      isDefault: true
    },
    items: [
      {
        productId: 'prod-apple-shimla',
        productName: 'Royal Delicious Apple (Shimla)',
        image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=400&q=80',
        unitLabel: '1 kg (~7-8 Apples)',
        quantity: 2,
        pricePerUnit: 180,
        totalPrice: 360
      },
      {
        productId: 'prod-ginger-garlic-combo',
        productName: 'Fresh Adrak & Lehsun Combo',
        image: 'https://images.unsplash.com/photo-1598030304671-5aa1d6f21128?auto=format&fit=crop&w=400&q=80',
        unitLabel: '500g (250g Adrak + 250g Lehsun)',
        quantity: 1,
        pricePerUnit: 85,
        totalPrice: 85
      }
    ],
    subtotal: 445,
    deliveryFee: 0,
    packagingFee: 5,
    discount: 0,
    total: 450,
    status: 'delivered',
    deliverySlot: 'Jul 10, 5:00 PM - 8:00 PM',
    paymentMethod: 'cod',
    paymentStatus: 'cash_on_delivery',
    createdAt: new Date('2026-07-10T16:30:00.000Z').toISOString(),
    estimatedDelivery: 'Delivered',
    statusHistory: [
      { status: 'placed', timestamp: '2026-07-10T16:30:00.000Z', note: 'Order placed' },
      { status: 'delivered', timestamp: '2026-07-10T18:00:00.000Z', note: 'Delivered' }
    ]
  },

  // June 2026 Orders
  {
    id: 'ord-demo-011',
    displayId: 'NFV-75900',
    customerId: 'cust-veer-1',
    customerName: 'Veer Rathod',
    customerPhone: '+91 98765 43210',
    deliveryAddress: {
      id: 'addr-1',
      type: 'home',
      name: 'Veer Rathod',
      phone: '+91 98765 43210',
      flat: 'Flat 402, Green Valley Apartments',
      area: 'Sector 14, MG Road',
      city: 'Gurugram',
      pincode: '122001',
      isDefault: true
    },
    items: [
      {
        productId: 'prod-combo-kitchen-essentials',
        productName: 'Weekly Kitchen Staples Basket',
        image: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=400&q=80',
        unitLabel: '1 Full Kitchen Basket (~5.4 kg)',
        quantity: 1,
        pricePerUnit: 219,
        totalPrice: 219
      },
      {
        productId: 'prod-tomato-hybrid',
        productName: 'Fresh Hybrid Tomato',
        image: 'https://images.unsplash.com/photo-1546470427-e26264be0b11?auto=format&fit=crop&w=400&q=80',
        unitLabel: '1 kg',
        quantity: 2,
        pricePerUnit: 40,
        totalPrice: 80
      },
      {
        productId: 'prod-coriander-fresh',
        productName: 'Fresh Coriander (Dhaniya Patta)',
        image: 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=400&q=80',
        unitLabel: '2 Bunches (~200g)',
        quantity: 1,
        pricePerUnit: 22,
        totalPrice: 22
      }
    ],
    subtotal: 321,
    deliveryFee: 0,
    packagingFee: 5,
    discount: 0,
    total: 326,
    status: 'delivered',
    deliverySlot: 'Jun 28, 6:00 AM - 9:00 AM',
    paymentMethod: 'upi',
    paymentStatus: 'completed',
    createdAt: new Date('2026-06-28T07:00:00.000Z').toISOString(),
    estimatedDelivery: 'Delivered',
    statusHistory: [
      { status: 'placed', timestamp: '2026-06-28T07:00:00.000Z', note: 'Order placed' },
      { status: 'delivered', timestamp: '2026-06-28T08:20:00.000Z', note: 'Delivered' }
    ]
  },
  {
    id: 'ord-demo-012',
    displayId: 'NFV-74600',
    customerId: 'cust-veer-1',
    customerName: 'Veer Rathod',
    customerPhone: '+91 98765 43210',
    deliveryAddress: {
      id: 'addr-1',
      type: 'home',
      name: 'Veer Rathod',
      phone: '+91 98765 43210',
      flat: 'Flat 402, Green Valley Apartments',
      area: 'Sector 14, MG Road',
      city: 'Gurugram',
      pincode: '122001',
      isDefault: true
    },
    items: [
      {
        productId: 'prod-banana-robusta',
        productName: 'Fresh Robusta Bananas (Kela)',
        image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=400&q=80',
        unitLabel: '12 Pieces (1 Dozen)',
        quantity: 2,
        pricePerUnit: 65,
        totalPrice: 130
      },
      {
        productId: 'prod-pomegranate-kandhari',
        productName: 'Kandhari Anar (Pomegranate)',
        image: 'https://images.unsplash.com/photo-1541344999736-83eca272f6fc?auto=format&fit=crop&w=400&q=80',
        unitLabel: '1 kg (~4-5 Pieces)',
        quantity: 1,
        pricePerUnit: 170,
        totalPrice: 170
      }
    ],
    subtotal: 300,
    deliveryFee: 0,
    packagingFee: 5,
    discount: 0,
    total: 305,
    status: 'delivered',
    deliverySlot: 'Jun 12, 6:00 AM - 9:00 AM',
    paymentMethod: 'upi',
    paymentStatus: 'completed',
    createdAt: new Date('2026-06-12T06:30:00.000Z').toISOString(),
    estimatedDelivery: 'Delivered',
    statusHistory: [
      { status: 'placed', timestamp: '2026-06-12T06:30:00.000Z', note: 'Order placed' },
      { status: 'delivered', timestamp: '2026-06-12T07:50:00.000Z', note: 'Delivered' }
    ]
  },

  // May 2026 Orders
  {
    id: 'ord-demo-013',
    displayId: 'NFV-73100',
    customerId: 'cust-veer-1',
    customerName: 'Veer Rathod',
    customerPhone: '+91 98765 43210',
    deliveryAddress: {
      id: 'addr-1',
      type: 'home',
      name: 'Veer Rathod',
      phone: '+91 98765 43210',
      flat: 'Flat 402, Green Valley Apartments',
      area: 'Sector 14, MG Road',
      city: 'Gurugram',
      pincode: '122001',
      isDefault: true
    },
    items: [
      {
        productId: 'prod-combo-kitchen-essentials',
        productName: 'Weekly Kitchen Staples Basket',
        image: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=400&q=80',
        unitLabel: '1 Full Kitchen Basket (~5.4 kg)',
        quantity: 1,
        pricePerUnit: 219,
        totalPrice: 219
      },
      {
        productId: 'prod-potato-fresh',
        productName: 'Fresh Farm Potatoes (Aloo)',
        image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=400&q=80',
        unitLabel: '2 kg Saver Bag',
        quantity: 1,
        pricePerUnit: 65,
        totalPrice: 65
      }
    ],
    subtotal: 284,
    deliveryFee: 30,
    packagingFee: 5,
    discount: 0,
    total: 319,
    status: 'delivered',
    deliverySlot: 'May 20, 6:00 AM - 9:00 AM',
    paymentMethod: 'upi',
    paymentStatus: 'completed',
    createdAt: new Date('2026-05-20T07:45:00.000Z').toISOString(),
    estimatedDelivery: 'Delivered',
    statusHistory: [
      { status: 'placed', timestamp: '2026-05-20T07:45:00.000Z', note: 'Order placed' },
      { status: 'delivered', timestamp: '2026-05-20T09:00:00.000Z', note: 'Delivered' }
    ]
  },
  {
    id: 'ord-demo-014',
    displayId: 'NFV-72200',
    customerId: 'cust-veer-1',
    customerName: 'Veer Rathod',
    customerPhone: '+91 98765 43210',
    deliveryAddress: {
      id: 'addr-1',
      type: 'home',
      name: 'Veer Rathod',
      phone: '+91 98765 43210',
      flat: 'Flat 402, Green Valley Apartments',
      area: 'Sector 14, MG Road',
      city: 'Gurugram',
      pincode: '122001',
      isDefault: true
    },
    items: [
      {
        productId: 'prod-apple-shimla',
        productName: 'Royal Delicious Apple (Shimla)',
        image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=400&q=80',
        unitLabel: '1 kg (~7-8 Apples)',
        quantity: 1,
        pricePerUnit: 180,
        totalPrice: 180
      },
      {
        productId: 'prod-banana-robusta',
        productName: 'Fresh Robusta Bananas (Kela)',
        image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=400&q=80',
        unitLabel: '6 Pieces (Half Dozen)',
        quantity: 1,
        pricePerUnit: 35,
        totalPrice: 35
      }
    ],
    subtotal: 215,
    deliveryFee: 30,
    packagingFee: 5,
    discount: 0,
    total: 250,
    status: 'delivered',
    deliverySlot: 'May 06, 6:00 AM - 9:00 AM',
    paymentMethod: 'upi',
    paymentStatus: 'completed',
    createdAt: new Date('2026-05-06T08:00:00.000Z').toISOString(),
    estimatedDelivery: 'Delivered',
    statusHistory: [
      { status: 'placed', timestamp: '2026-05-06T08:00:00.000Z', note: 'Order placed' },
      { status: 'delivered', timestamp: '2026-05-06T09:15:00.000Z', note: 'Delivered' }
    ]
  }
];

export class OrderService {
  private static getStoredOrders(): Order[] {
    try {
      const data = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length >= INITIAL_SAMPLE_ORDERS.length) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Could not read stored orders', e);
    }
    // Seed initial demo orders
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(INITIAL_SAMPLE_ORDERS));
    return INITIAL_SAMPLE_ORDERS;
  }

  private static saveOrders(orders: Order[]): void {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch (e) {
      console.error('Could not save orders', e);
    }
  }

  // Retrieve orders (customer-scoped or all for admin)
  static async getOrders(customerId?: string, isAdmin: boolean = false): Promise<Order[]> {
    await new Promise((r) => setTimeout(r, 80));
    const orders = this.getStoredOrders();
    if (isAdmin) {
      return orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    if (customerId) {
      return orders
        .filter((o) => o.customerId === customerId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return orders;
  }

  // Retrieve single order
  static async getOrderById(id: string): Promise<Order | null> {
    const orders = this.getStoredOrders();
    const order = orders.find((o) => o.id === id || o.displayId === id);
    return order || null;
  }

  // Create order from checkout
  static async createOrder(orderInput: {
    customerId: string;
    customerName: string;
    customerPhone: string;
    deliveryAddress: Address;
    items: CartItem[];
    subtotal: number;
    deliveryFee: number;
    packagingFee: number;
    discount: number;
    couponCode?: string;
    total: number;
    deliverySlot: string;
    deliveryInstructions?: string;
    paymentMethod: 'cod' | 'upi' | 'card';
  }): Promise<Order> {
    await new Promise((r) => setTimeout(r, 180));
    const orders = this.getStoredOrders();

    const orderItems: OrderItem[] = orderInput.items.map((item) => ({
      productId: item.productId,
      productName: item.product.name,
      image: item.product.image,
      unitLabel: item.selectedOption.label,
      quantity: item.quantity,
      pricePerUnit: item.selectedOption.price,
      totalPrice: item.selectedOption.price * item.quantity
    }));

    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      displayId: `NFV-${randomSuffix}`,
      customerId: orderInput.customerId,
      customerName: orderInput.customerName,
      customerPhone: orderInput.customerPhone,
      deliveryAddress: orderInput.deliveryAddress,
      items: orderItems,
      subtotal: orderInput.subtotal,
      deliveryFee: orderInput.deliveryFee,
      packagingFee: orderInput.packagingFee,
      discount: orderInput.discount,
      couponCode: orderInput.couponCode,
      total: orderInput.total,
      status: 'placed',
      deliverySlot: orderInput.deliverySlot,
      deliveryInstructions: orderInput.deliveryInstructions,
      paymentMethod: orderInput.paymentMethod,
      paymentStatus: orderInput.paymentMethod === 'cod' ? 'cash_on_delivery' : 'completed',
      createdAt: new Date().toISOString(),
      estimatedDelivery: 'Today within selected slot',
      statusHistory: [
        {
          status: 'placed',
          timestamp: new Date().toISOString(),
          note: 'Demonstration Order created successfully in local pipeline.'
        }
      ]
    };
    orders.unshift(newOrder);
    this.saveOrders(orders);
    NotificationService.notifyStatusChange(newOrder, 'placed');
    return newOrder;
  }

  // Admin: Update order status
  static async updateOrderStatus(
    orderId: string,
    newStatus: OrderStatus,
    note?: string
  ): Promise<Order> {
    const orders = this.getStoredOrders();
    const index = orders.findIndex((o) => o.id === orderId);
    if (index === -1) {
      throw new Error(`Order ${orderId} not found`);
    }

    const order = orders[index];
    const defaultNotes: Record<OrderStatus, string> = {
      placed: 'Order placed by customer.',
      confirmed: 'Order confirmed and allocated to fulfillment hub.',
      packing: 'Quality inspection passed. Fresh produce weighed and packed in breathable bags.',
      out_for_delivery: 'Out for delivery with courier partner.',
      delivered: 'Package delivered at customer address.',
      cancelled: 'Order cancelled.'
    };

    const updatedHistory = [
      ...order.statusHistory,
      {
        status: newStatus,
        timestamp: new Date().toISOString(),
        note: note || defaultNotes[newStatus]
      }
    ];

    let partner = order.deliveryPartner;
    if (newStatus === 'out_for_delivery' && !partner) {
      partner = {
        name: 'Suresh Verma',
        phone: '+91 98711 00223',
        vehicleNumber: 'DL-04-EV-5561'
      };
    }

    const updatedOrder: Order = {
      ...order,
      status: newStatus,
      statusHistory: updatedHistory,
      deliveryPartner: partner
    };

    orders[index] = updatedOrder;
    this.saveOrders(orders);
    NotificationService.notifyStatusChange(updatedOrder, newStatus, note);
    return updatedOrder;
  }

  // Customer: Cancel order
  static async cancelOrder(orderId: string, reason?: string): Promise<Order> {
    return this.updateOrderStatus(orderId, 'cancelled', reason || 'Cancelled by customer.');
  }

  // Customer: Submit or update rating & feedback for delivered order
  static async submitOrderFeedback(orderId: string, feedback: OrderFeedback): Promise<Order> {
    const orders = this.getStoredOrders();
    const index = orders.findIndex((o) => o.id === orderId);
    if (index === -1) {
      throw new Error(`Order ${orderId} not found`);
    }

    const order = orders[index];
    const updatedOrder: Order = {
      ...order,
      feedback: {
        ...feedback,
        submittedAt: feedback.submittedAt || new Date().toISOString()
      }
    };

    orders[index] = updatedOrder;
    this.saveOrders(orders);
    return updatedOrder;
  }

  // Developer SuperAdmin: Reset orders to initial sample data
  static async resetOrders(): Promise<Order[]> {
    this.saveOrders(INITIAL_SAMPLE_ORDERS);
    return INITIAL_SAMPLE_ORDERS;
  }

  // Developer SuperAdmin: Seed 5 test pipeline orders
  static async seedDemoOrders(): Promise<Order[]> {
    const orders = this.getStoredOrders();
    const demoStages: OrderStatus[] = ['placed', 'confirmed', 'packing', 'out_for_delivery', 'delivered'];
    const newDemoOrders: Order[] = demoStages.map((st, i) => {
      const idNum = Math.floor(10000 + Math.random() * 90000);
      return {
        id: `ord-seed-${Date.now()}-${i}`,
        displayId: `NFV-${idNum}`,
        customerId: 'user-cust-1',
        customerName: 'Veer Rathod',
        customerPhone: '+91 98765 43210',
        deliveryAddress: {
          id: 'addr-1',
          type: 'home',
          name: 'Veer Rathod',
          phone: '+91 98765 43210',
          flat: 'Flat 402, Green Valley Apartments',
          area: 'Sector 14, MG Road',
          city: 'Gurugram',
          pincode: '122001',
          isDefault: true
        },
        items: [
          {
            productId: 'prod-tomato-hybrid',
            productName: 'Fresh Hybrid Tomato',
            image: 'https://images.unsplash.com/photo-1546470427-e26264be0b11?auto=format&fit=crop&w=400&q=80',
            unitLabel: '1 kg',
            quantity: 2,
            pricePerUnit: 40,
            totalPrice: 80
          }
        ],
        subtotal: 80,
        deliveryFee: 30,
        packagingFee: 5,
        discount: 0,
        total: 115,
        status: st,
        deliverySlot: 'Today Evening Slot (4 PM - 7 PM)',
        paymentMethod: 'upi',
        paymentStatus: 'completed',
        createdAt: new Date().toISOString(),
        estimatedDelivery: st === 'delivered' ? 'Delivered' : 'Within 45 minutes',
        statusHistory: [
          {
            status: st,
            timestamp: new Date().toISOString(),
            note: `Auto-generated test order in stage: ${st}`
          }
        ],
        deliveryPartner: st === 'out_for_delivery' || st === 'delivered' ? {
          name: 'Ramesh Kumar (EV-Rider)',
          phone: '+91 98111 22334',
          vehicleNumber: 'HR-26-EV-9012'
        } : undefined
      };
    });

    const combined = [...newDemoOrders, ...orders];
    this.saveOrders(combined);
    return combined;
  }
}

