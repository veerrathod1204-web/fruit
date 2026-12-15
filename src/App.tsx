import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { CustomerHome } from './components/CustomerHome';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { OrderTrackingModal } from './components/OrderTrackingModal';
import { CustomerProfileView } from './components/CustomerProfileView';
import { AdminDashboard } from './components/AdminDashboard';
import { BusinessDashboard } from './components/BusinessDashboard';
import { DeveloperDashboard } from './components/DeveloperDashboard';
import { RoleLoginModal } from './components/RoleLoginModal';
import { AddAddressModal } from './components/AddAddressModal';
import { DemoDataNotice } from './components/DemoDataNotice';
import { InAppCallModal } from './components/InAppCallModal';
import { PermissionsManagerModal } from './components/PermissionsManagerModal';
import { AILocationInsightsModal } from './components/AILocationInsightsModal';
import { 
  PermissionStateStatus, 
  LocationCoordinates, 
  ActiveCallSession, 
  STORE_HUB_COORDINATES, 
  getFriendlyLocationName 
} from './services/callAndLocationService';

import { 
  Product, 
  ProductCategory, 
  ProductUnitOption, 
  CartItem, 
  Order, 
  User, 
  Address, 
  OrderStatus, 
  AppNotification,
  AppRole,
  OrderFeedback 
} from './types';
import { ProductService } from './services/productService';
import { OrderService } from './services/orderService';
import { AuthService } from './services/authService';
import { NotificationService } from './services/notificationService';

const CART_STORAGE_KEY = 'nitin_fresh_cart_items_v1';
const WISHLIST_STORAGE_KEY = 'nitin_fresh_wishlist_v1';

export default function App() {
  // Navigation & 4-Role State
  const [currentRole, setCurrentRole] = useState<AppRole>(() => AuthService.getCurrentRole());
  const [activeTab, setActiveTab] = useState<'home' | 'categories' | 'orders' | 'profile'>('home');
  const [isRoleLoginModalOpen, setIsRoleLoginModalOpen] = useState(false);
  const [targetLoginRole, setTargetLoginRole] = useState<AppRole>('admin');

  // Accounts List (synchronized across Business & Developer views)
  const [accounts, setAccounts] = useState<User[]>(() => AuthService.getAllAccounts());

  // Wishlist State (Persisted)
  const [wishlistProductIds, setWishlistProductIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return stored
        ? JSON.parse(stored)
        : ['prod-tomato-hybrid', 'prod-palak-leafy', 'prod-apple-shimla'];
    } catch {
      return ['prod-tomato-hybrid', 'prod-palak-leafy'];
    }
  });

  // Notification State
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    NotificationService.getNotifications()
  );

  // User & Address State
  const [currentUser, setCurrentUser] = useState<User>(() => AuthService.getActiveUser());
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);

  // Catalog State
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [productError, setProductError] = useState<string | null>(null);

  // Filters & Search
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [organicOnly, setOrganicOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'popular' | 'price-low' | 'price-high' | 'rating'>('popular');

  // Modals & Drawers
  const [selectedProductForModal, setSelectedProductForModal] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeTrackedOrder, setActiveTrackedOrder] = useState<Order | null>(null);

  // Cart State (Persisted)
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Orders State
  const [orders, setOrders] = useState<Order[]>([]);

  // Toast / Feedback message
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  // Device Permissions & Live Features State (User & Admin)
  const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false);
  const [locationPermission, setLocationPermission] = useState<PermissionStateStatus>('prompt');
  const [micPermission, setMicPermission] = useState<PermissionStateStatus>('prompt');
  const [userCoords, setUserCoords] = useState<LocationCoordinates | null>(() => {
    try {
      const stored = localStorage.getItem('nitin_fresh_coords_v1');
      return stored ? JSON.parse(stored) : STORE_HUB_COORDINATES;
    } catch {
      return STORE_HUB_COORDINATES;
    }
  });
  const [isLiveTrackingEnabled, setIsLiveTrackingEnabled] = useState(true);
  const [activeCallSession, setActiveCallSession] = useState<ActiveCallSession | null>(null);
  const [isGeminiModalOpen, setIsGeminiModalOpen] = useState(false);

  // Check initial permissions from browser
  useEffect(() => {
    if (typeof navigator !== 'undefined' && (navigator as any).permissions) {
      (navigator as any).permissions.query({ name: 'geolocation' })
        .then((res: any) => {
          setLocationPermission(res.state as PermissionStateStatus);
          res.onchange = () => setLocationPermission(res.state as PermissionStateStatus);
        })
        .catch(() => {});

      (navigator as any).permissions.query({ name: 'microphone' })
        .then((res: any) => {
          setMicPermission(res.state as PermissionStateStatus);
          res.onchange = () => setMicPermission(res.state as PermissionStateStatus);
        })
        .catch(() => {});
    }
  }, []);

  const handleRequestLocation = useCallback(async (): Promise<LocationCoordinates | null> => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationPermission('unsupported');
      return null;
    }

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords: LocationCoordinates = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy: pos.coords.accuracy || 10,
            timestamp: pos.timestamp,
            addressLabel: getFriendlyLocationName(pos.coords.latitude, pos.coords.longitude)
          };
          setUserCoords(coords);
          setLocationPermission('granted');
          try {
            localStorage.setItem('nitin_fresh_coords_v1', JSON.stringify(coords));
          } catch (e) {}
          showToast(`📍 Live GPS acquired: ${coords.addressLabel}`);
          resolve(coords);
        },
        (err) => {
          console.warn('Geolocation error:', err);
          setLocationPermission('denied');
          const fallbackCoords: LocationCoordinates = {
            ...STORE_HUB_COORDINATES,
            accuracy: 20,
            timestamp: Date.now(),
            addressLabel: 'Sector 29 Hub, Gurugram (GPS Pinned)'
          };
          setUserCoords(fallbackCoords);
          showToast('📍 Live GPS permission unavailable. Using Central Hub location.');
          resolve(fallbackCoords);
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    });
  }, []);

  const handleRequestMic = useCallback(async (): Promise<boolean> => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setMicPermission('unsupported');
      return false;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setMicPermission('granted');
      stream.getTracks().forEach((t) => t.stop());
      showToast('🎙️ Microphone permission granted for HD in-app calling!');
      return true;
    } catch (err) {
      console.warn('Microphone error:', err);
      setMicPermission('denied');
      showToast('🎙️ Microphone permission blocked or declined.');
      return false;
    }
  }, []);

  const handleStartInAppCall = useCallback((
    targetName: string, 
    targetPhone: string, 
    targetRole: 'customer' | 'admin' | 'business' | 'developer' | 'rider'
  ) => {
    const session: ActiveCallSession = {
      id: `call_${Date.now()}`,
      caller: {
        name: currentUser.name,
        phone: currentUser.phone,
        role: currentRole
      },
      receiver: {
        name: targetName,
        phone: targetPhone,
        role: targetRole
      },
      status: 'calling',
      durationSeconds: 0,
      isMuted: false,
      isSpeakerOn: true,
      micPermissionGranted: micPermission === 'granted'
    };
    setActiveCallSession(session);
  }, [currentRole, currentUser, micPermission]);

  const handleEndInAppCall = useCallback(() => {
    if (activeCallSession) {
      setActiveCallSession((prev) => prev ? { ...prev, status: 'ended' } : null);
      setTimeout(() => {
        setActiveCallSession(null);
      }, 1200);
    }
  }, [activeCallSession]);

  const handleUpdateCallSession = useCallback((updated: Partial<ActiveCallSession>) => {
    setActiveCallSession((prev) => prev ? { ...prev, ...updated } : null);
  }, []);

  // Sync cart to local storage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (e) {
      console.warn('Failed to save cart', e);
    }
  }, [cartItems]);

  // Subscribe to real-time notification updates
  useEffect(() => {
    const unsubscribe = NotificationService.subscribe((updatedNotifications) => {
      setNotifications(updatedNotifications);
    });
    return unsubscribe;
  }, []);

  const handleMarkNotificationRead = (id: string) => {
    NotificationService.markAsRead(id);
  };

  const handleMarkAllNotificationsRead = () => {
    NotificationService.markAllAsRead();
  };

  const handleClearNotifications = () => {
    NotificationService.clearAll();
  };

  const handleSelectNotificationOrder = async (orderId: string) => {
    const foundOrder = orders.find((o) => o.id === orderId) || await OrderService.getOrderById(orderId);
    if (foundOrder) {
      setActiveTrackedOrder(foundOrder);
    }
  };

  // Sync wishlist to local storage
  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistProductIds));
    } catch (e) {
      console.warn('Failed to save wishlist', e);
    }
  }, [wishlistProductIds]);

  // Toggle product in/out of wishlist
  const handleToggleWishlist = (product: Product, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setWishlistProductIds((prev) => {
      const exists = prev.includes(product.id);
      if (exists) {
        showToast(`Removed "${product.name}" from Favorites`);
        return prev.filter((id) => id !== product.id);
      } else {
        showToast(`❤️ Saved "${product.name}" to Favorites`);
        return [...prev, product.id];
      }
    });
  };

  // Load Products
  const loadProducts = useCallback(async () => {
    try {
      setIsLoadingProducts(true);
      setProductError(null);
      const data = await ProductService.searchAndFilter({
        query: searchQuery,
        category: activeCategory,
        inStockOnly,
        organicOnly,
        sortBy
      });
      setProducts(data);
    } catch (err: any) {
      console.error(err);
      setProductError('Unable to load produce catalog. Please try again.');
    } finally {
      setIsLoadingProducts(false);
    }
  }, [searchQuery, activeCategory, inStockOnly, organicOnly, sortBy]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Load Orders
  const loadOrders = useCallback(async () => {
    try {
      const isAdminOrDev = currentRole === 'admin' || currentRole === 'business' || currentRole === 'developer';
      const ords = await OrderService.getOrders(
        isAdminOrDev ? undefined : currentUser.id,
        isAdminOrDev
      );
      setOrders(ords);
    } catch (err) {
      console.error('Failed to load orders', err);
    }
  }, [currentRole, currentUser.id]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  // Refresh Accounts
  const refreshAccounts = () => {
    setAccounts(AuthService.getAllAccounts());
  };

  // Handle Role Switching
  const handleSwitchRoleModal = (roleToSwitch: AppRole) => {
    setTargetLoginRole(roleToSwitch);
    setIsRoleLoginModalOpen(true);
  };

  const handleRoleLoginSuccess = (role: AppRole, user: User) => {
    AuthService.setActiveUserId(user.id);
    setCurrentUser(user);
    setCurrentRole(role);
    setIsRoleLoginModalOpen(false);
    showToast(`Signed into ${role.toUpperCase()} View as ${user.name}`);
  };

  const handleDirectViewSwitch = (newRole: AppRole) => {
    AuthService.setRole(newRole);
    const active = AuthService.getActiveUser();
    setCurrentUser(active);
    setCurrentRole(newRole);
    showToast(`Switched to ${newRole.toUpperCase()} View`);
  };

  // Business & Developer Account Operations
  const handleUpdateAccount = (id: string, updates: Partial<User>) => {
    AuthService.updateAccount(id, updates);
    refreshAccounts();
    const updatedUser = AuthService.getActiveUser();
    setCurrentUser(updatedUser);
    showToast('Account credentials and permissions updated');
  };

  const handleCreateAccount = (userData: Omit<User, 'id' | 'joinedAt'>) => {
    const created = AuthService.createAccount(userData);
    refreshAccounts();
    showToast(`Access granted to ${created.name} (${created.role} view)`);
  };

  const handleDeleteAccount = (id: string) => {
    AuthService.deleteAccount(id);
    refreshAccounts();
    showToast('Account removed');
  };

  const handleImpersonateAccount = (user: User) => {
    AuthService.setActiveUserId(user.id);
    setCurrentUser(user);
    setCurrentRole(user.role);
    showToast(`Impersonating ${user.name} (${user.role} view)`);
  };

  // Developer Reset & Seed Functions
  const handleResetFactoryData = async () => {
    await ProductService.resetCatalog();
    AuthService.resetAccounts();
    await OrderService.resetOrders();
    await loadProducts();
    await loadOrders();
    refreshAccounts();
    setCurrentUser(AuthService.getCustomerUser());
    showToast('All produce, orders, and credentials reset to factory defaults');
  };

  const handleSeedDemoOrders = async () => {
    await OrderService.seedDemoOrders();
    await loadOrders();
    showToast('Seeded 5 new pipeline demonstration orders');
  };

  // Cart operations
  const handleAddToCart = (product: Product, option: ProductUnitOption, quantity: number = 1) => {
    setCartItems((prev) => {
      const existingIdx = prev.findIndex(
        (item) => item.productId === product.id && item.selectedOption.label === option.label
      );

      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx].quantity += quantity;
        return updated;
      } else {
        const newItem: CartItem = {
          cartItemId: `${product.id}-${option.label}-${Date.now()}`,
          productId: product.id,
          product,
          selectedOption: option,
          quantity
        };
        return [...prev, newItem];
      }
    });

    showToast(`Added ${quantity} × ${product.name} (${option.label}) to basket`);
  };

  const handleUpdateCartQuantity = (cartItemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      setCartItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
    } else {
      setCartItems((prev) =>
        prev.map((item) =>
          item.cartItemId === cartItemId ? { ...item, quantity: newQuantity } : item
        )
      );
    }
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    setCartItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  // Place Order handler (via OrderService)
  const handlePlaceOrder = async (orderPayload: {
    deliveryAddress: Address;
    deliverySlot: string;
    deliveryInstructions?: string;
    paymentMethod: 'cod' | 'upi' | 'card';
    couponCode?: string;
    discount: number;
    subtotal: number;
    deliveryFee: number;
    packagingFee: number;
    total: number;
  }) => {
    const createdOrder = await OrderService.createOrder({
      customerId: currentUser.id,
      customerName: currentUser.name,
      customerPhone: currentUser.phone,
      deliveryAddress: orderPayload.deliveryAddress,
      items: cartItems,
      subtotal: orderPayload.subtotal,
      deliveryFee: orderPayload.deliveryFee,
      packagingFee: orderPayload.packagingFee,
      discount: orderPayload.discount,
      couponCode: orderPayload.couponCode,
      total: orderPayload.total,
      deliverySlot: orderPayload.deliverySlot,
      deliveryInstructions: orderPayload.deliveryInstructions,
      paymentMethod: orderPayload.paymentMethod
    });

    // Clear cart
    setCartItems([]);
    await loadOrders();
    return createdOrder;
  };

  const handleOrderSuccess = (order: Order) => {
    setActiveTrackedOrder(order);
    showToast(`Order ${order.displayId} placed successfully!`);
  };

  // Reorder items
  const handleReorder = (order: Order) => {
    const newItems: CartItem[] = order.items.map((it) => {
      const existingProduct = products.find((p) => p.id === it.productId) || {
        id: it.productId,
        name: it.productName,
        category: 'vegetables',
        description: 'Fresh vegetable item',
        image: it.image,
        inStock: true,
        stockQuantity: 50,
        rating: 4.8,
        reviewCount: 20,
        origin: 'Fresh Harvest',
        allowedUnitTypes: ['kg'],
        defaultUnit: 'kg',
        unitOptions: [{ label: it.unitLabel, unit: 'kg', multiplier: 1, price: it.pricePerUnit, mrp: it.pricePerUnit * 1.2 }]
      } as Product;

      return {
        cartItemId: `${it.productId}-${it.unitLabel}-${Date.now()}-${Math.random()}`,
        productId: it.productId,
        product: existingProduct,
        selectedOption: {
          label: it.unitLabel,
          unit: 'kg',
          multiplier: 1,
          price: it.pricePerUnit,
          mrp: it.pricePerUnit * 1.2
        },
        quantity: it.quantity
      };
    });

    setCartItems((prev) => [...prev, ...newItems]);
    setIsCartOpen(true);
    showToast(`Added ${order.items.length} items from ${order.displayId} to basket!`);
  };

  // Address operations
  const handleSaveAddress = (addressInput: Omit<Address, 'id'>) => {
    AuthService.addAddress(addressInput);
    setCurrentUser(AuthService.getCustomerUser());
    showToast('New delivery address saved');
  };

  const handleSetDefaultAddress = (addressId: string) => {
    AuthService.setDefaultAddress(addressId);
    setCurrentUser(AuthService.getCustomerUser());
    showToast('Default address updated');
  };

  const handleDeleteAddress = (addressId: string) => {
    AuthService.deleteAddress(addressId);
    setCurrentUser(AuthService.getCustomerUser());
    showToast('Address removed');
  };

  // Submit Feedback for Delivered Order
  const handleSubmitOrderFeedback = async (orderId: string, feedback: OrderFeedback) => {
    try {
      const updated = await OrderService.submitOrderFeedback(orderId, feedback);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      if (activeTrackedOrder && activeTrackedOrder.id === orderId) {
        setActiveTrackedOrder(updated);
      }
      showToast(`⭐ Thank you! Your review for order ${updated.displayId} has been saved.`);
    } catch (err) {
      console.error('Failed to submit feedback', err);
      showToast('❌ Unable to save feedback. Please try again.');
    }
  };

  // Admin Mutations
  const handleAdminUpdateOrderStatus = async (orderId: string, newStatus: OrderStatus) => {
    const updated = await OrderService.updateOrderStatus(orderId, newStatus);
    await loadOrders();
    showToast(`🔔 Live Alert: ${updated.displayId} is now ${newStatus.replace(/_/g, ' ')}`);
  };

  const handleAdminAddProduct = async (productData: Omit<Product, 'id'>) => {
    await ProductService.createProduct(productData);
    await loadProducts();
    showToast(`Added "${productData.name}" to store catalog`);
  };

  const handleAdminUpdateProduct = async (id: string, updates: Partial<Product>) => {
    await ProductService.updateProduct(id, updates);
    await loadProducts();
    showToast('Product updated');
  };

  const handleAdminUpdateStock = async (id: string, newStock: number, inStock?: boolean) => {
    await ProductService.updateStock(id, newStock, inStock);
    await loadProducts();
    showToast('Produce inventory updated');
  };

  const handleAdminDeleteProduct = async (id: string) => {
    await ProductService.deleteProduct(id);
    await loadProducts();
    showToast('Product removed from catalog');
  };

  const handleAdminResetCatalog = async () => {
    await ProductService.resetCatalog();
    await loadProducts();
    showToast('Catalog restored to default sample produce');
  };

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const activeOrdersCount = orders.filter(
    (o) => o.status !== 'delivered' && o.status !== 'cancelled'
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-emerald-200">
      {/* Informational banner: Only visible in privileged staff/admin views */}
      {currentRole !== 'customer' && <DemoDataNotice />}

      {/* 4 VIEWS ROUTING */}
      {currentRole === 'developer' ? (
        <DeveloperDashboard
          accounts={accounts}
          orders={orders}
          products={products}
          onSwitchToView={handleDirectViewSwitch}
          onImpersonateAccount={handleImpersonateAccount}
          onUpdateAccount={handleUpdateAccount}
          onDeleteAccount={handleDeleteAccount}
          onResetFactoryData={handleResetFactoryData}
          onSeedDemoOrders={handleSeedDemoOrders}
        />
      ) : currentRole === 'business' ? (
        <BusinessDashboard
          orders={orders}
          accounts={accounts}
          onUpdateAccount={handleUpdateAccount}
          onCreateAccount={handleCreateAccount}
          onSwitchToView={handleDirectViewSwitch}
        />
      ) : currentRole === 'admin' ? (
        <AdminDashboard
          products={products}
          orders={orders}
          onUpdateOrderStatus={handleAdminUpdateOrderStatus}
          onAddProduct={handleAdminAddProduct}
          onUpdateProduct={handleAdminUpdateProduct}
          onUpdateStock={handleAdminUpdateStock}
          onDeleteProduct={handleAdminDeleteProduct}
          onResetCatalog={handleAdminResetCatalog}
          onSwitchToCustomer={() => handleDirectViewSwitch('customer')}
          onSwitchToView={handleDirectViewSwitch}
          onOpenPermissionsModal={() => setIsPermissionsModalOpen(true)}
          onStartInAppCall={handleStartInAppCall}
          locationPermission={locationPermission}
          micPermission={micPermission}
          userCoords={userCoords}
          onRequestLocation={handleRequestLocation}
        />
      ) : (
        <>
          {/* Main Storefront: Customer / User View */}
          <Header
            cartCount={totalCartCount}
            onOpenCart={() => setIsCartOpen(true)}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            currentRole={currentRole}
            onSwitchRole={handleSwitchRoleModal}
            currentUser={currentUser}
            onOpenProfile={() => setActiveTab('profile')}
            onOpenAddressSelector={() => setIsAddressModalOpen(true)}
            onNavigateHome={() => {
              setActiveTab('home');
              setActiveCategory('all');
              setSearchQuery('');
            }}
            activeCategory={activeCategory}
            notifications={notifications}
            onMarkNotificationRead={handleMarkNotificationRead}
            onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
            onClearNotifications={handleClearNotifications}
            onSelectNotificationOrder={handleSelectNotificationOrder}
            onOpenRoleModal={() => setIsRoleLoginModalOpen(true)}
            onOpenPermissionsModal={() => setIsPermissionsModalOpen(true)}
            onOpenGeminiAIInsights={() => setIsGeminiModalOpen(true)}
            locationPermission={locationPermission}
            micPermission={micPermission}
            onQuickInAppCall={() => handleStartInAppCall('Nitin Fresh Store Admin', '+91 98765 43210', 'admin')}
          />

          {/* Body Views based on activeTab */}
          <main className="flex-1">
            {activeTab === 'home' || activeTab === 'categories' ? (
              <CustomerHome
                products={products}
                isLoading={isLoadingProducts}
                error={productError}
                onRetry={loadProducts}
                activeCategory={activeCategory}
                onSelectCategory={setActiveCategory}
                inStockOnly={inStockOnly}
                onToggleInStockOnly={() => setInStockOnly(!inStockOnly)}
                organicOnly={organicOnly}
                onToggleOrganicOnly={() => setOrganicOnly(!organicOnly)}
                sortBy={sortBy}
                onSortChange={setSortBy}
                onOpenProductDetails={(prod) => setSelectedProductForModal(prod)}
                cartItems={cartItems}
                onAddToCart={(prod, opt) => handleAddToCart(prod, opt, 1)}
                onUpdateCartQuantity={handleUpdateCartQuantity}
                onOpenCart={() => setIsCartOpen(true)}
                onResetFilters={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                  setInStockOnly(false);
                  setOrganicOnly(false);
                  setSortBy('popular');
                }}
                wishlistProductIds={wishlistProductIds}
                onToggleWishlist={handleToggleWishlist}
                locationPermission={locationPermission}
                userCoords={userCoords}
                onRequestLocation={handleRequestLocation}
                onOpenPermissionsHub={() => setIsPermissionsModalOpen(true)}
                onOpenGeminiAIInsights={() => setIsGeminiModalOpen(true)}
                onOpenManualAddressModal={() => setIsAddressModalOpen(true)}
              />
            ) : activeTab === 'orders' || activeTab === 'profile' ? (
              <CustomerProfileView
                user={currentUser}
                orders={orders}
                onOpenOrderTracking={(ord) => setActiveTrackedOrder(ord)}
                onAddNewAddress={() => setIsAddressModalOpen(true)}
                onSetDefaultAddress={handleSetDefaultAddress}
                onDeleteAddress={handleDeleteAddress}
                onReorder={handleReorder}
                onSwitchToAdmin={() => handleSwitchRoleModal('admin')}
                wishlistProductIds={wishlistProductIds}
                allProducts={products}
                onToggleWishlist={handleToggleWishlist}
                onOpenProductDetails={(prod) => setSelectedProductForModal(prod)}
                onAddToCart={(prod, opt) => handleAddToCart(prod, opt, 1)}
                onNavigateHome={() => setActiveTab('home')}
                onOpenPermissionsModal={() => setIsPermissionsModalOpen(true)}
                onStartInAppCall={handleStartInAppCall}
                locationPermission={locationPermission}
                micPermission={micPermission}
                userCoords={userCoords}
                onRequestLocation={handleRequestLocation}
                onRequestMic={handleRequestMic}
                isLiveTrackingEnabled={isLiveTrackingEnabled}
                onToggleLiveTracking={setIsLiveTrackingEnabled}
                onOpenGeminiAIInsights={() => setIsGeminiModalOpen(true)}
                onSubmitOrderFeedback={handleSubmitOrderFeedback}
              />
            ) : null}
          </main>

          {/* Mobile Bottom Navigation */}
          <BottomNav
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            cartCount={totalCartCount}
            onOpenCart={() => setIsCartOpen(true)}
            activeOrdersCount={activeOrdersCount}
          />
        </>
      )}

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProductForModal}
        onClose={() => setSelectedProductForModal(null)}
        onAddToCart={handleAddToCart}
        isWishlisted={selectedProductForModal ? wishlistProductIds.includes(selectedProductForModal.id) : false}
        onToggleWishlist={handleToggleWishlist}
        existingCartQuantity={
          selectedProductForModal
            ? cartItems
                .filter((ci) => ci.productId === selectedProductForModal.id)
                .reduce((s, i) => s + i.quantity, 0)
            : 0
        }
      />

      {/* Cart Drawer & Checkout */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        addresses={currentUser.addresses}
        onAddNewAddress={() => setIsAddressModalOpen(true)}
        onPlaceOrder={handlePlaceOrder}
        onOrderSuccess={handleOrderSuccess}
      />

      {/* Order Tracking Modal with Live GPS and In-App Call */}
      <OrderTrackingModal
        order={activeTrackedOrder}
        onClose={() => setActiveTrackedOrder(null)}
        onCancelOrder={async (orderId) => {
          await OrderService.cancelOrder(orderId);
          await loadOrders();
          setActiveTrackedOrder(null);
          showToast('Order cancelled.');
        }}
        onReorder={handleReorder}
        onStartInAppCall={handleStartInAppCall}
        onRequestLocation={handleRequestLocation}
        userCoords={userCoords}
        isLiveTrackingEnabled={isLiveTrackingEnabled}
        onOpenPermissionsModal={() => setIsPermissionsModalOpen(true)}
        onOpenGeminiAIInsights={() => setIsGeminiModalOpen(true)}
        onSubmitFeedback={handleSubmitOrderFeedback}
      />

      {/* Add Address Modal with Live GPS Autofill */}
      <AddAddressModal
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
        onSave={handleSaveAddress}
        onRequestLocation={handleRequestLocation}
      />

      {/* 4-View Role Switcher & Login Modal */}
      <RoleLoginModal
        isOpen={isRoleLoginModalOpen}
        onClose={() => setIsRoleLoginModalOpen(false)}
        targetRole={targetLoginRole}
        onSuccess={handleRoleLoginSuccess}
      />

      {/* Live Location GPS & In-App Voice Call Permissions Hub Modal */}
      <PermissionsManagerModal
        isOpen={isPermissionsModalOpen}
        onClose={() => setIsPermissionsModalOpen(false)}
        role={currentRole}
        locationPermission={locationPermission}
        micPermission={micPermission}
        userCoords={userCoords}
        onRequestLocation={handleRequestLocation}
        onRequestMic={handleRequestMic}
        isLiveTrackingEnabled={isLiveTrackingEnabled}
        onToggleLiveTracking={setIsLiveTrackingEnabled}
        onStartInAppCall={handleStartInAppCall}
        onOpenGeminiAIInsights={() => setIsGeminiModalOpen(true)}
      />

      {/* Active In-App Voice Call Session Modal */}
      <InAppCallModal
        callSession={activeCallSession}
        onEndCall={handleEndInAppCall}
        onUpdateSession={handleUpdateCallSession}
        onRequestMicPermission={handleRequestMic}
      />

      {/* Gemini AI Location & Freshness Insights Modal */}
      <AILocationInsightsModal
        isOpen={isGeminiModalOpen}
        onClose={() => setIsGeminiModalOpen(false)}
        userCoords={userCoords}
        onRequestLocation={handleRequestLocation}
        dailySpecials={products.filter((p) => p.isPopular || p.isSeasonal).slice(0, 3)}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900/95 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-xl backdrop-blur-md flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
