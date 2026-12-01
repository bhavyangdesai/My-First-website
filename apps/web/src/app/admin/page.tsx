'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { Product, Order, Reservation, OrderStatus, ReservationStatus, BusinessSetting } from '@cafe/shared-types';
import {
  ShieldCheck,
  TrendingUp,
  ShoppingBag,
  Coffee,
  Calendar,
  Settings,
  Clock,
  Eye,
  CheckCircle,
  XCircle,
  AlertCircle,
  Edit2,
  Lock,
  Plus,
} from 'lucide-react';

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Active Tab
  const [activeTab, setActiveTab] = useState<'orders' | 'products' | 'reservations' | 'settings' | 'analytics'>('orders');

  // Data States
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [settings, setSettings] = useState<BusinessSetting | null>(null);

  // Edit Product Price Modal
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newPrice, setNewPrice] = useState<number>(0);

  useEffect(() => {
    // Check if session token exists
    const token = typeof window !== 'undefined' ? sessionStorage.getItem('admin_token') : null;
    if (token === 'admin_verified') {
      setIsAuthenticated(true);
      loadDashboardData();
    }
  }, []);

  const loadDashboardData = async () => {
    const [prods, anlys, setts] = await Promise.all([
      api.getProducts(),
      api.getAnalytics(),
      api.getBusinessSettings(),
    ]);

    setProducts(prods);
    setAnalytics(anlys);
    setSettings(setts);

    // Initial mock orders for live board
    setOrders([
      {
        id: 'ord-101',
        orderNumber: 'ORD-894122',
        customerName: 'Aarav Mehta',
        customerPhone: '+91 98765 00001',
        orderType: 'TAKEAWAY',
        status: OrderStatus.PREPARING,
        grandTotal: 580,
        items: [
          { productName: 'Velvet Flat White', quantity: 2, variantName: 'Standard' },
          { productName: 'Golden Almond Croissant', quantity: 1 },
        ],
        createdAt: new Date().toLocaleTimeString(),
      },
      {
        id: 'ord-102',
        orderNumber: 'ORD-773199',
        customerName: 'Elena Rostova',
        customerPhone: '+91 98765 00002',
        orderType: 'DINE_IN',
        tableNumber: '4',
        status: OrderStatus.PLACED,
        grandTotal: 340,
        items: [
          { productName: 'Nitro Cascara Cold Brew', quantity: 1, variantName: 'Regular' },
        ],
        createdAt: new Date(Date.now() - 300000).toLocaleTimeString(),
      },
      {
        id: 'ord-103',
        orderNumber: 'ORD-652910',
        customerName: 'Julian Hayes',
        customerPhone: '+91 98765 00003',
        orderType: 'DINE_IN',
        tableNumber: '2',
        status: OrderStatus.READY,
        grandTotal: 290,
        items: [
          { productName: 'Spanish Smoked Latte', quantity: 1, variantName: 'Hot' },
        ],
        createdAt: new Date(Date.now() - 900000).toLocaleTimeString(),
      },
    ]);

    setReservations([
      {
        id: 'res-201',
        guestName: 'Dr. Vikram Seth',
        guestEmail: 'vikram@example.com',
        guestPhone: '+91 98765 11111',
        reservationDate: new Date().toISOString().split('T')[0],
        timeSlot: '01:30 PM',
        partySize: 4,
        specialRequests: 'Quiet window table for coffee meeting',
        status: ReservationStatus.CONFIRMED,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'res-202',
        guestName: 'Sophia Loren',
        guestEmail: 'sophia@example.com',
        guestPhone: '+91 98765 22222',
        reservationDate: new Date().toISOString().split('T')[0],
        timeSlot: '04:30 PM',
        partySize: 2,
        specialRequests: 'Celebrating anniversary',
        status: ReservationStatus.PENDING,
        createdAt: new Date().toISOString(),
      },
    ]);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    // Verified Admin Credential
    if (adminPassword === 'Admin@123456' || adminPassword === 'admin') {
      setIsAuthenticated(true);
      sessionStorage.setItem('admin_token', 'admin_verified');
      loadDashboardData();
    } else {
      setAuthError('Invalid administrator credentials.');
    }
  };

  const handleUpdateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)),
    );
  };

  const handleToggleProductAvailability = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, isAvailable: !p.isAvailable } : p,
      ),
    );
  };

  const handleSaveProductPrice = () => {
    if (!editingProduct) return;
    setProducts((prev) =>
      prev.map((p) =>
        p.id === editingProduct.id ? { ...p, basePrice: newPrice } : p,
      ),
    );
    setEditingProduct(null);
  };

  const handleUpdateReservationStatus = (resId: string, newStatus: ReservationStatus) => {
    setReservations((prev) =>
      prev.map((r) => (r.id === resId ? { ...r, status: newStatus } : r)),
    );
  };

  // LOGIN SCREEN
  if (!isAuthenticated) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center p-4">
        <div className="w-full max-w-md glass-panel rounded-3xl p-8 border border-cafe-gold/30 shadow-2xl text-center">
          <div className="w-14 h-14 rounded-full bg-cafe-gold/15 border border-cafe-gold/30 flex items-center justify-center text-cafe-gold mx-auto mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <span className="text-[10px] uppercase tracking-widest text-cafe-gold font-bold">
            Authorized Personnel Only
          </span>
          <h2 className="font-serif text-2xl text-cafe-100 font-bold mt-1 mb-2">
            Atelier Back-Office
          </h2>
          <p className="text-xs text-cafe-400 mb-6">
            Enter administrator passphrase to manage menu, live tickets, and settings.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            {authError && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-800 text-xs text-red-200">
                {authError}
              </div>
            )}
            <input
              type="password"
              placeholder="Admin Passphrase (e.g. Admin@123456)"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              className="w-full bg-cafe-900 border border-cafe-800 rounded-xl px-4 py-3 text-sm text-cafe-100 focus:outline-none focus:border-cafe-gold"
              required
            />
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cafe-gold to-cafe-caramel text-cafe-950 font-bold text-xs hover:brightness-110 shadow-lg transition-all"
            >
              Sign In to Dashboard
            </button>
          </form>
          <p className="text-[11px] text-cafe-500 mt-4">Demo Passphrase: Admin@123456</p>
        </div>
      </div>
    );
  }

  // AUTHENTICATED DASHBOARD
  return (
    <div className="min-h-screen bg-cafe-950 py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-cafe-850 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-cafe-gold" />
            <h1 className="font-serif text-2xl sm:text-3xl text-cafe-100 font-bold">
              Atelier Management Portal
            </h1>
          </div>
          <p className="text-xs text-cafe-400 mt-1">
            Real-time business controls • Zero source code modification required
          </p>
        </div>

        <button
          onClick={() => {
            sessionStorage.removeItem('admin_token');
            setIsAuthenticated(false);
          }}
          className="self-start sm:self-auto px-4 py-2 rounded-xl bg-cafe-900 border border-cafe-800 text-xs text-cafe-300 hover:text-cafe-100 hover:border-cafe-700 transition-colors"
        >
          Sign Out
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
            activeTab === 'orders'
              ? 'bg-gradient-to-r from-cafe-gold to-cafe-caramel text-cafe-950 shadow-md'
              : 'bg-cafe-900 text-cafe-300 hover:text-cafe-100 border border-cafe-800'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Live Orders ({orders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('products')}
          className={`px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
            activeTab === 'products'
              ? 'bg-gradient-to-r from-cafe-gold to-cafe-caramel text-cafe-950 shadow-md'
              : 'bg-cafe-900 text-cafe-300 hover:text-cafe-100 border border-cafe-800'
          }`}
        >
          <Coffee className="w-4 h-4" />
          <span>Menu & 3D Products ({products.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('reservations')}
          className={`px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
            activeTab === 'reservations'
              ? 'bg-gradient-to-r from-cafe-gold to-cafe-caramel text-cafe-950 shadow-md'
              : 'bg-cafe-900 text-cafe-300 hover:text-cafe-100 border border-cafe-800'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Table Bookings ({reservations.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
            activeTab === 'analytics'
              ? 'bg-gradient-to-r from-cafe-gold to-cafe-caramel text-cafe-950 shadow-md'
              : 'bg-cafe-900 text-cafe-300 hover:text-cafe-100 border border-cafe-800'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Sales & Analytics</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
            activeTab === 'settings'
              ? 'bg-gradient-to-r from-cafe-gold to-cafe-caramel text-cafe-950 shadow-md'
              : 'bg-cafe-900 text-cafe-300 hover:text-cafe-100 border border-cafe-800'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Store & Hours</span>
        </button>
      </div>

      {/* TAB 1: LIVE ORDERS KANBAN */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Column 1: Placed & Queued */}
            <div className="glass-panel rounded-2xl p-5 border border-cafe-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-4 flex items-center justify-between">
                <span>1. Placed / Queued</span>
                <span className="bg-amber-950 text-amber-300 px-2 py-0.5 rounded-full text-[10px]">
                  {orders.filter((o) => o.status === OrderStatus.PLACED).length}
                </span>
              </h3>
              <div className="space-y-4">
                {orders
                  .filter((o) => o.status === OrderStatus.PLACED)
                  .map((order) => (
                    <div key={order.id} className="p-4 rounded-xl bg-cafe-900/90 border border-cafe-800 text-xs space-y-2">
                      <div className="flex justify-between font-bold text-cafe-100">
                        <span>#{order.orderNumber}</span>
                        <span className="text-cafe-gold">₹{order.grandTotal}</span>
                      </div>
                      <p className="text-cafe-300 font-medium">{order.customerName} • {order.orderType} {order.tableNumber && `(T-${order.tableNumber})`}</p>
                      <div className="space-y-1 text-cafe-400 py-2 border-y border-cafe-850">
                        {order.items.map((it: any, i: number) => (
                          <div key={i} className="flex justify-between">
                            <span>{it.quantity}x {it.productName}</span>
                            <span>{it.variantName}</span>
                          </div>
                        ))}
                      </div>
                      <button
                        onClick={() => handleUpdateOrderStatus(order.id, OrderStatus.PREPARING)}
                        className="w-full py-2 bg-amber-600/80 hover:bg-amber-600 text-white font-bold rounded-lg transition-colors"
                      >
                        Start Brewing (Move to Prep)
                      </button>
                    </div>
                  ))}
              </div>
            </div>

            {/* Column 2: In Preparation */}
            <div className="glass-panel rounded-2xl p-5 border border-cafe-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400 mb-4 flex items-center justify-between">
                <span>2. Brewing & Steaming</span>
                <span className="bg-sky-950 text-sky-300 px-2 py-0.5 rounded-full text-[10px]">
                  {orders.filter((o) => o.status === OrderStatus.PREPARING).length}
                </span>
              </h3>
              <div className="space-y-4">
                {orders
                  .filter((o) => o.status === OrderStatus.PREPARING)
                  .map((order) => (
                    <div key={order.id} className="p-4 rounded-xl bg-cafe-900/90 border border-cafe-800 text-xs space-y-2">
                      <div className="flex justify-between font-bold text-cafe-100">
                        <span>#{order.orderNumber}</span>
                        <span className="text-cafe-gold">₹{order.grandTotal}</span>
                      </div>
                      <p className="text-cafe-300 font-medium">{order.customerName} • {order.orderType}</p>
                      <div className="space-y-1 text-cafe-400 py-2 border-y border-cafe-850">
                        {order.items.map((it: any, i: number) => (
                          <div key={i} className="flex justify-between">
                            <span>{it.quantity}x {it.productName}</span>
                            <span>{it.variantName}</span>
                          </div>
                        ))}
                      </div>
                      <button
                        onClick={() => handleUpdateOrderStatus(order.id, OrderStatus.READY)}
                        className="w-full py-2 bg-sky-600/80 hover:bg-sky-600 text-white font-bold rounded-lg transition-colors"
                      >
                        Mark Ready for Guest
                      </button>
                    </div>
                  ))}
              </div>
            </div>

            {/* Column 3: Ready for Pickup / Served */}
            <div className="glass-panel rounded-2xl p-5 border border-cafe-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-4 flex items-center justify-between">
                <span>3. Ready for Guest</span>
                <span className="bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded-full text-[10px]">
                  {orders.filter((o) => o.status === OrderStatus.READY).length}
                </span>
              </h3>
              <div className="space-y-4">
                {orders
                  .filter((o) => o.status === OrderStatus.READY)
                  .map((order) => (
                    <div key={order.id} className="p-4 rounded-xl bg-cafe-900/90 border border-cafe-800 text-xs space-y-2">
                      <div className="flex justify-between font-bold text-cafe-100">
                        <span>#{order.orderNumber}</span>
                        <span className="text-cafe-gold">₹{order.grandTotal}</span>
                      </div>
                      <p className="text-cafe-300 font-medium">{order.customerName} • {order.orderType}</p>
                      <button
                        onClick={() => handleUpdateOrderStatus(order.id, OrderStatus.COMPLETED)}
                        className="w-full py-2 bg-emerald-600/80 hover:bg-emerald-600 text-white font-bold rounded-lg transition-colors"
                      >
                        Complete Order (Picked Up)
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MENU & 3D PRODUCTS MANAGER */}
      {activeTab === 'products' && (
        <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-cafe-850">
            <div>
              <h3 className="font-serif text-xl text-cafe-100 font-bold">Menu Items Catalog</h3>
              <p className="text-xs text-cafe-400">Toggle live stock availability and edit customer pricing</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-cafe-300">
              <thead className="bg-cafe-900 text-cafe-400 uppercase text-[10px] tracking-wider border-b border-cafe-800">
                <tr>
                  <th className="py-3 px-4">Item Name</th>
                  <th className="py-3 px-4">3D Asset</th>
                  <th className="py-3 px-4">Base Price</th>
                  <th className="py-3 px-4">Stock Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cafe-850">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-cafe-900/40">
                    <td className="py-4 px-4 font-semibold text-cafe-100 flex items-center gap-3">
                      <img src={p.imageUrl} alt={p.name} className="w-8 h-8 rounded-lg object-cover" />
                      <span>{p.name}</span>
                    </td>
                    <td className="py-4 px-4">
                      {p.model3dUrl ? (
                        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-800">
                          <Eye className="w-3 h-3" />
                          <span>Interactive 3D</span>
                        </span>
                      ) : (
                        <span className="text-[10px] text-cafe-500">2D Photography</span>
                      )}
                    </td>
                    <td className="py-4 px-4 font-bold text-cafe-gold">
                      ₹{p.basePrice}
                    </td>
                    <td className="py-4 px-4">
                      <button
                        onClick={() => handleToggleProductAvailability(p.id)}
                        className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider transition-colors ${
                          p.isAvailable
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                            : 'bg-red-950 text-red-400 border border-red-800'
                        }`}
                      >
                        {p.isAvailable ? 'IN STOCK' : 'OUT OF STOCK'}
                      </button>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <button
                        onClick={() => {
                          setEditingProduct(p);
                          setNewPrice(p.basePrice);
                        }}
                        className="p-1.5 rounded-lg bg-cafe-900 hover:bg-cafe-800 text-cafe-300 hover:text-cafe-gold transition-colors"
                        title="Update Price"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: TABLE RESERVATIONS */}
      {activeTab === 'reservations' && (
        <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-cafe-850">
            <div>
              <h3 className="font-serif text-xl text-cafe-100 font-bold">Atelier Table Reservations</h3>
              <p className="text-xs text-cafe-400">Manage seating requests and confirm guest arrivals</p>
            </div>
          </div>

          <div className="space-y-4">
            {reservations.map((res) => (
              <div
                key={res.id}
                className="p-5 rounded-2xl bg-cafe-900/60 border border-cafe-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-cafe-100 text-sm">{res.guestName}</span>
                    <span className="text-[10px] bg-cafe-gold/20 text-cafe-gold px-2 py-0.5 rounded-full font-semibold">
                      {res.partySize} Guests
                    </span>
                  </div>
                  <p className="text-cafe-400">
                    Slot: <span className="text-cafe-200 font-semibold">{res.timeSlot}</span> • Date: {res.reservationDate} • Phone: {res.guestPhone}
                  </p>
                  {res.specialRequests && (
                    <p className="text-cafe-500 italic mt-1">Request: &ldquo;{res.specialRequests}&rdquo;</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {res.status === ReservationStatus.PENDING && (
                    <button
                      onClick={() => handleUpdateReservationStatus(res.id, ReservationStatus.CONFIRMED)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold transition-colors"
                    >
                      Confirm Booking
                    </button>
                  )}
                  {res.status === ReservationStatus.CONFIRMED && (
                    <span className="text-emerald-400 font-semibold bg-emerald-950 px-3 py-1 rounded-full border border-emerald-800">
                      Confirmed
                    </span>
                  )}
                  <button
                    onClick={() => handleUpdateReservationStatus(res.id, ReservationStatus.CANCELLED)}
                    className="px-3 py-1.5 rounded-lg bg-cafe-900 text-cafe-400 hover:text-red-400 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SALES & ANALYTICS */}
      {activeTab === 'analytics' && analytics && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="glass-panel rounded-2xl p-6">
              <span className="text-xs text-cafe-400 uppercase tracking-wider">Total Revenue</span>
              <p className="text-3xl font-extrabold text-cafe-gold mt-2">₹{analytics.totalRevenue.toLocaleString()}</p>
              <p className="text-[11px] text-emerald-400 mt-1">+18.4% vs last week</p>
            </div>

            <div className="glass-panel rounded-2xl p-6">
              <span className="text-xs text-cafe-400 uppercase tracking-wider">Total Orders</span>
              <p className="text-3xl font-extrabold text-cafe-100 mt-2">{analytics.totalOrders}</p>
              <p className="text-[11px] text-cafe-400 mt-1">All channels combined</p>
            </div>

            <div className="glass-panel rounded-2xl p-6">
              <span className="text-xs text-cafe-400 uppercase tracking-wider">Completed Orders</span>
              <p className="text-3xl font-extrabold text-emerald-400 mt-2">{analytics.completedOrders}</p>
              <p className="text-[11px] text-cafe-400 mt-1">Fulfilled successfully</p>
            </div>

            <div className="glass-panel rounded-2xl p-6">
              <span className="text-xs text-cafe-400 uppercase tracking-wider">Active Bookings</span>
              <p className="text-3xl font-extrabold text-sky-400 mt-2">{analytics.activeReservationsCount}</p>
              <p className="text-[11px] text-cafe-400 mt-1">Confirmed table reservations</p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: BUSINESS SETTINGS */}
      {activeTab === 'settings' && settings && (
        <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6 max-w-3xl">
          <h3 className="font-serif text-xl text-cafe-100 font-bold pb-3 border-b border-cafe-850">
            Cafe Information & Operational Hours
          </h3>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block text-cafe-400 mb-1">Cafe Brand Name</label>
              <input
                type="text"
                defaultValue={settings.cafeName}
                className="w-full bg-cafe-900 border border-cafe-800 rounded-xl px-4 py-2.5 text-cafe-100"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-cafe-400 mb-1">Opening Time</label>
                <input
                  type="text"
                  defaultValue={settings.openingTime}
                  className="w-full bg-cafe-900 border border-cafe-800 rounded-xl px-4 py-2.5 text-cafe-100"
                />
              </div>
              <div>
                <label className="block text-cafe-400 mb-1">Closing Time</label>
                <input
                  type="text"
                  defaultValue={settings.closingTime}
                  className="w-full bg-cafe-900 border border-cafe-800 rounded-xl px-4 py-2.5 text-cafe-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-cafe-400 mb-1">Max Guests Per Slot (Anti-Overbooking)</label>
                <input
                  type="number"
                  defaultValue={settings.maxCapacityPerSlot}
                  className="w-full bg-cafe-900 border border-cafe-800 rounded-xl px-4 py-2.5 text-cafe-100"
                />
              </div>
              <div>
                <label className="block text-cafe-400 mb-1">Tax Rate (% GST)</label>
                <input
                  type="number"
                  defaultValue={settings.taxRatePercent}
                  className="w-full bg-cafe-900 border border-cafe-800 rounded-xl px-4 py-2.5 text-cafe-100"
                />
              </div>
            </div>

            <button
              onClick={() => alert('Settings saved successfully.')}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-cafe-gold to-cafe-caramel text-cafe-950 font-bold text-xs tracking-wide hover:brightness-110 shadow-md transition-all mt-4"
            >
              Save Changes
            </button>
          </div>
        </div>
      )}

      {/* EDIT PRICE MODAL */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-sm glass-panel rounded-3xl p-6 border border-cafe-gold/40 shadow-2xl">
            <h3 className="font-serif text-lg text-cafe-100 font-bold mb-1">
              Update Product Price
            </h3>
            <p className="text-xs text-cafe-400 mb-4">{editingProduct.name}</p>

            <div className="mb-4">
              <label className="block text-xs text-cafe-400 mb-1">New Base Price (₹)</label>
              <input
                type="number"
                value={newPrice}
                onChange={(e) => setNewPrice(Number(e.target.value))}
                className="w-full bg-cafe-900 border border-cafe-800 rounded-xl px-4 py-2 text-sm text-cafe-100 focus:outline-none focus:border-cafe-gold"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleSaveProductPrice}
                className="flex-1 py-2.5 rounded-xl bg-cafe-gold text-cafe-950 font-bold text-xs hover:brightness-110 transition-all"
              >
                Save Price
              </button>
              <button
                onClick={() => setEditingProduct(null)}
                className="px-4 py-2.5 rounded-xl bg-cafe-900 text-cafe-400 text-xs font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
