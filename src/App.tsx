import React, { useState, useEffect, useMemo } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  Home, Users, Package, Receipt, User, Wallet, ShoppingBag, Send, Copy, Check,
  ShieldCheck, Zap, BatteryCharging, Car, Bike, Wrench, Cpu, Building2,
  ChevronRight, Upload, AlertCircle, CheckCircle2, XCircle, ExternalLink,
  LogOut, Lock, Phone, Mail, Sparkles, FileCheck, Search, Plus, Minus, Trash2, X
} from 'lucide-react';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
const supabase = isSupabaseConfigured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

type NavTab = 'home' | 'team' | 'packages' | 'records' | 'me';
type PaymentMethodType = 'CBE' | 'Telebirr';
type ReceiptStatus = 'Pending' | 'Approved' | 'Rejected';

interface EVServicePackage {
  id: string; tier: string; price: number; durationDays: number;
  perkTitle: string; chargingCredits: string; serviceDiscount: string; description: string;
}
interface EVProduct {
  id: string; name: string; category: string; price: number;
  specs: string; stock: string; description: string;
}
interface EVCategoriesItem {
  id: string; title: string; subtitle: string; description: string;
  highlights: string[]; iconName: string;
}
interface PurchasedPackage {
  id: string; tier: string; price: number; purchaseDate: string;
  expirationDate: string; status: 'Active' | 'Expired';
}
interface PaymentReceiptRecord {
  id: string; referenceCode: string; paymentMethod: PaymentMethodType;
  amountEtb: number; transactionRef: string; receiptPreviewUrl?: string;
  purpose: string; status: ReceiptStatus; rejectionReason?: string;
  creditedOnce: boolean; createdAt: string; customerPhone?: string;
}
interface CartItem { product: EVProduct; quantity: number; }

const PAYMENT_ACCOUNTS = {
  CBE: { bankName: 'Commercial Bank of Ethiopia (CBE)', accountNumber: '1000547016932', accountName: 'Kefalo' },
  Telebirr: { bankName: 'Telebirr Mobile Money', accountNumber: '0902616563', accountName: 'Jilo' }
};

const VIP_SERVICE_PLANS: EVServicePackage[] = [
  { id: 'vip-1', tier: 'VIP 1', price: 700, durationDays: 10, perkTitle: 'Starter Scooter & Charging Pass', chargingCredits: '35 kWh Fast Charge', serviceDiscount: '5% Parts Discount', description: '10-day access to Addis Ababa partner charging stations and basic diagnostic checks.' },
  { id: 'vip-2', tier: 'VIP 2', price: 1500, durationDays: 10, perkTitle: 'Commuter E-Moto Care Pass', chargingCredits: '80 kWh Fast Charge', serviceDiscount: '8% Parts Discount', description: 'Priority battery swap bay access and brake/tire inspection for daily electric riders.' },
  { id: 'vip-3', tier: 'VIP 3', price: 3000, durationDays: 30, perkTitle: 'Monthly Urban EV Pass', chargingCredits: '175 kWh Fast Charge', serviceDiscount: '10% Parts Discount', description: 'Full 30-day fast-charging bundle plus scheduled firmware & controller diagnostics.' },
  { id: 'vip-4', tier: 'VIP 4', price: 6000, durationDays: 30, perkTitle: 'Pro Delivery Fleet Pass', chargingCredits: '380 kWh Fast Charge', serviceDiscount: '12% Parts Discount', description: 'Designed for commercial e-motorcycle and cargo tricycle operators needing rapid turnaround.' },
  { id: 'vip-5', tier: 'VIP 5', price: 12000, durationDays: 60, perkTitle: 'Executive Sedan Care Plan', chargingCredits: '800 kWh DC Fast Charge', serviceDiscount: '15% Parts Discount', description: '60-day DC fast-charging allowance, battery thermal health check, and roadside assistance.' },
  { id: 'vip-6', tier: 'VIP 6', price: 25000, durationDays: 60, perkTitle: 'Multi-Vehicle Business Pass', chargingCredits: '1,750 kWh DC Fast Charge', serviceDiscount: '18% Parts Discount', description: 'Covers up to 3 company EVs with dedicated charging slots and preventative maintenance.' },
  { id: 'vip-7', tier: 'VIP 7', price: 50000, durationDays: 90, perkTitle: 'Enterprise EV Hub Membership', chargingCredits: '3,600 kWh DC Fast Charge', serviceDiscount: '22% Parts Discount', description: '90-day high-volume energy bundle, priority spare parts reservation, and on-site technician support.' },
  { id: 'vip-8', tier: 'VIP 8', price: 100000, durationDays: 90, perkTitle: 'Platinum Fleet & Infrastructure Partner', chargingCredits: '7,500 kWh DC Fast Charge', serviceDiscount: '25% Parts Discount', description: 'Complete 90-day fleet energy allocation, charger installation consultation, and 24/7 dispatch.' }
];
  const EV_CATEGORIES: EVCategoriesItem[] = [
  { id: 'cat-1', title: 'Electric Motorcycles', subtitle: 'High-torque urban & delivery bikes', description: 'Zero-emission electric motorcycles engineered for steep city gradients and commercial delivery routes.', highlights: ['72V Lithium-Ion Swappable Packs', 'Up to 130 km Range per Charge', 'Regenerative Braking'], iconName: 'Bike' },
  { id: 'cat-2', title: 'Electric Scooters', subtitle: 'Lightweight commuter mobility', description: 'Foldable and step-through electric scooters built for daily campus, office, and neighborhood commutes.', highlights: ['350W–1200W Hub Motors', 'Portable Home Charging', 'Smart App Lock'], iconName: 'Zap' },
  { id: 'cat-3', title: 'EV Batteries', subtitle: 'LiFePO4 & NMC battery modules', description: 'High-cycle-life lithium iron phosphate packs with smart BMS protection for two-wheelers and cars.', highlights: ['3,000+ Charge Cycles', 'Smart Thermal BMS', '2-Year Store Warranty'], iconName: 'BatteryCharging' },
  { id: 'cat-4', title: 'EV Charging Stations', subtitle: 'AC Wallboxes & DC Fast Chargers', description: 'Home, commercial, and fleet charging hardware compatible with GB/T, Type 2, and CCS2 standards.', highlights: ['7kW–22kW AC Wallboxes', '60kW–120kW DC Fast Units', 'RFID & Mobile Billing'], iconName: 'BatteryCharging' },
  { id: 'cat-5', title: 'Electric Cars', subtitle: 'Compact hatchbacks & family SUVs', description: 'Modern pure-electric passenger vehicles available for showroom reservation and fleet procurement.', highlights: ['400–520 km CLTC Range', 'CCS2 / GB/T Dual Port Support', 'Full Local Parts Support'], iconName: 'Car' },
  { id: 'cat-6', title: 'EV Spare Parts', subtitle: 'Controllers, motors, tires & brakes', description: 'Genuine OEM replacement components for electric scooters, motorcycles, and passenger EVs.', highlights: ['Sine-Wave Controllers', 'Brushless Hub Motors', 'Ceramic Brake Pads'], iconName: 'Wrench' },
  { id: 'cat-7', title: 'EV Infrastructure', subtitle: 'Solar carports & swap cabinets', description: 'Turnkey microgrid charging canopies and multi-bay battery swapping stations for commercial sites.', highlights: ['Solar-Hybrid Integration', '8-Slot Battery Swap Cabinets', 'Load Balancing'], iconName: 'Building2' },
  { id: 'cat-8', title: 'Advanced Electric Mobility', subtitle: 'Fleet telematics & smart BMS', description: 'GPS fleet tracking, remote battery diagnostics, and smart energy management software.', highlights: ['Real-Time State of Health', 'Geofencing & Anti-Theft', 'Energy Analytics'], iconName: 'Cpu' }
];

const EV_CATALOG_PRODUCTS: EVProduct[] = [
  { id: 'prod-1', name: 'KJ Urban Commuter Scooter S1', category: 'Electric Scooters', price: 42500, specs: '800W Motor • 65 km Range • 48V 20Ah', stock: 'In Stock (Addis Showroom)', description: 'Lightweight foldable commuter scooter with dual disc brakes and LED dashboard.' },
  { id: 'prod-2', name: 'KJ Cargo Pro Electric Motorcycle', category: 'Electric Motorcycles', price: 148000, specs: '3000W Mid-Drive • 125 km Range • Dual Battery', stock: 'In Stock', description: 'Heavy-duty electric motorcycle built for commercial courier fleets and steep hills.' },
  { id: 'prod-3', name: '72V 45Ah LiFePO4 Swappable Battery', category: 'EV Batteries', price: 54000, specs: '3,500 Cycles • Smart Bluetooth BMS', stock: 'In Stock', description: 'High-safety lithium iron phosphate pack compatible with KJ electric motorcycles.' },
  { id: 'prod-4', name: '7kW Smart AC Home Wallbox Charger', category: 'EV Charging Stations', price: 36500, specs: 'Type 2 / GB/T • IP65 Weatherproof • RFID', stock: 'In Stock', description: 'Wall-mounted residential and office charger with surge and earth-leakage protection.' },
  { id: 'prod-5', name: 'KJ City Compact EV Hatchback', category: 'Electric Cars', price: 1850000, specs: '405 km Range • 5 Seats • Fast Charge 30-80% in 35m', stock: 'Showroom Booking Open', description: 'Efficient 5-door electric city car with modern infotainment and local service warranty.' },
  { id: 'prod-6', name: '72V Sine-Wave Vector Controller Kit', category: 'EV Spare Parts', price: 11800, specs: '100A Peak • Waterproof Aluminum Housing', stock: 'In Stock', description: 'High-efficiency motor controller for smooth acceleration and regenerative braking.' }
];

const formatETB = (amount: number) => `ETB ${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const generateReferenceCode = () => `KJ-PAY-${Math.floor(100000 + Math.random() * 900000)}`;

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [mobileInput, setMobileInput] = useState<string>('');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState<string>('');
  const [inviteCodeInput, setInviteCodeInput] = useState<string>('KJ18149398');
  const [authError, setAuthError] = useState<string>('');
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [userPhone, setUserPhone] = useState<string>('0911234567');
  const [userEmail, setUserEmail] = useState<string>('customer@kjev.et');
  const [userReferralCode] = useState<string>('KJ126689');
  const [storeCreditBalance, setStoreCreditBalance] = useState<number>(200.0);
  const [isAdminMode, setIsAdminMode] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedCategory, setSelectedCategory] = useState<EVCategoriesItem | null>(null);
  const [selectedCatalogFilter, setSelectedCatalogFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [cart, setCart] = useState<CartItem[]>([{ product: EV_CATALOG_PRODUCTS[3], quantity: 1 }]);
  const [showCartDrawer, setShowCartDrawer] = useState<boolean>(false);
  const [myPackages, setMyPackages] = useState<PurchasedPackage[]>([
    { id: 'pkg-init-1', tier: 'VIP 1 — Starter Charging Pass', price: 700, purchaseDate: '2026-12-01', expirationDate: '2026-12-11', status: 'Active' }
  ]);
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodType>('CBE');
  const [depositAmount, setDepositAmount] = useState<string>('1500');
  const [transactionRefInput, setTransactionRefInput] = useState<string>('');
  const [paymentPurpose, setPaymentPurpose] = useState<string>('Store Credit Top-Up');
  const [receiptFilePreview, setReceiptFilePreview] = useState<string>('');
  const [currentRefCode, setCurrentRefCode] = useState<string>(generateReferenceCode());
  const [paymentSubmitMessage, setPaymentSubmitMessage] = useState<string>('');
  const [paymentRecords, setPaymentRecords] = useState<PaymentReceiptRecord[]>([
    { id: 'rec-101', referenceCode: 'KJ-PAY-482910', paymentMethod: 'CBE', amountEtb: 1500, transactionRef: 'FT2634098123', purpose: 'VIP 2 Service Pass Order', status: 'Pending', creditedOnce: false, createdAt: '2026-12-07 14:20', customerPhone: '0911234567' },
    { id: 'rec-100', referenceCode: 'KJ-PAY-391044', paymentMethod: 'Telebirr', amountEtb: 200, transactionRef: 'BKL9823410', purpose: 'Initial Store Credit', status: 'Approved', creditedOnce: true, createdAt: '2026-12-05 09:45', customerPhone: '0911234567' }
  ]);
  const [rejectingRecordId, setRejectingRecordId] = useState<string | null>(null);
  const [rejectionReasonInput, setRejectionReasonInput] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => { setToastMessage(msg); setTimeout(() => setToastMessage(null), 3200); };
  const handleCopy = (text: string, key: string, label: string) => {
    navigator.clipboard?.writeText(text); setCopiedKey(key); showToast(`${label} copied: ${text}`);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) { setIsAuthenticated(true); setUserEmail(data.session.user.email || 'customer@kjev.et'); }
    });
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setAuthError('');
    const cleanPhone = mobileInput.trim();
    if (!cleanPhone || cleanPhone.length < 9) { setAuthError('Please enter a valid Ethiopian mobile number (e.g. 09xxxxxxxx).'); return; }
    if (passwordInput.length < 6) { setAuthError('Password must be at least 6 characters.'); return; }
    if (authMode === 'register' && passwordInput !== confirmPasswordInput) { setAuthError('Passwords do not match.'); return; }
    setAuthLoading(true);
    const derivedEmail = `${cleanPhone}@kjev.et`;
    try {
      if (supabase) {
        if (authMode === 'register') {
          const { error } = await supabase.auth.signUp({ email: derivedEmail, password: passwordInput, options: { data: { phone: cleanPhone, referral_code: inviteCodeInput || null } } });
          if (error) throw error;
        } else {
          const { error } = await supabase.auth.signInWithPassword({ email: derivedEmail, password: passwordInput });
          if (error) throw error;
        }
      }
      setUserPhone(cleanPhone); setUserEmail(derivedEmail); setIsAuthenticated(true);
      showToast(authMode === 'register' ? 'Account created!' : 'Welcome back!');
    } catch (err: any) { setAuthError(err?.message || 'Authentication failed.'); }
    finally { setAuthLoading(false); }
  };

  const handleLogout = async () => {
    if (supabase) await supabase.auth.signOut();
    setIsAuthenticated(false); setPasswordInput(''); setConfirmPasswordInput(''); showToast('Signed out safely.');
  };

  const openPaymentModal = (purpose = 'Store Credit Top-Up', presetAmount = '1500') => {
    setPaymentPurpose(purpose); setDepositAmount(presetAmount); setCurrentRefCode(generateReferenceCode());
    setTransactionRefInput(''); setReceiptFilePreview(''); setPaymentSubmitMessage(''); setShowPaymentModal(true);
  };

  const handleReceiptFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setReceiptFilePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmitPaymentReceipt = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(depositAmount);
    if (isNaN(numericAmount) || numericAmount <= 0) { setPaymentSubmitMessage('Please enter a valid ETB amount.'); return; }
    if (!transactionRefInput.trim()) { setPaymentSubmitMessage('Please enter your CBE or Telebirr transaction reference ID.'); return; }
    const newRecord: PaymentReceiptRecord = {
      id: `rec-${Date.now()}`, referenceCode: currentRefCode, paymentMethod: selectedMethod,
      amountEtb: numericAmount, transactionRef: transactionRefInput.trim(),
      receiptPreviewUrl: receiptFilePreview || undefined, purpose: paymentPurpose,
      status: 'Pending', creditedOnce: false, createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '), customerPhone: userPhone
    };
    if (supabase) {
      const { data: userData } = await supabase.auth.getUser();
      if (userData.user) {
        await supabase.from('ev_payment_receipts').insert({
          user_id: userData.user.id, reference_code: newRecord.referenceCode, payment_method: newRecord.paymentMethod,
          amount_etb: newRecord.amountEtb, transaction_ref: newRecord.transactionRef, purpose: newRecord.purpose, status: 'Pending', credited_once: false
        });
      }
    }
    setPaymentRecords((prev) => [newRecord, ...prev]);
    setShowPaymentModal(false); setActiveTab('records'); showToast('Payment receipt submitted for verification.');
  };

  const handleAdminApproveReceipt = async (record: PaymentReceiptRecord) => {
    if (record.status !== 'Pending' || record.creditedOnce) return;
    if (supabase) await supabase.rpc('verify_ev_payment_receipt', { p_receipt_id: record.id, p_decision: 'Approved' });
    setPaymentRecords((prev) => prev.map((item) => item.id === record.id ? { ...item, status: 'Approved', creditedOnce: true } : item));
    setStoreCreditBalance((prev) => prev + record.amountEtb);
    showToast(`Approved ${formatETB(record.amountEtb)} and credited once.`);
  };

  const handleAdminRejectReceipt = async (recordId: string) => {
    const reason = rejectionReasonInput.trim() || 'Transaction reference could not be verified.';
    if (supabase) await supabase.rpc('verify_ev_payment_receipt', { p_receipt_id: recordId, p_decision: 'Rejected', p_rejection_reason: reason });
    setPaymentRecords((prev) => prev.map((item) => item.id === recordId ? { ...item, status: 'Rejected', rejectionReason: reason } : item));
    setRejectingRecordId(null); setRejectionReasonInput(''); showToast('Payment receipt marked as Rejected.');
  };
     const handlePurchasePlan = (plan: EVServicePackage) => {
    if (storeCreditBalance >= plan.price) {
      setStoreCreditBalance((prev) => prev - plan.price);
      const today = new Date(); const exp = new Date(today); exp.setDate(today.getDate() + plan.durationDays);
      setMyPackages((prev) => [{ id: `pkg-${Date.now()}`, tier: `${plan.tier} — ${plan.perkTitle}`, price: plan.price, purchaseDate: today.toISOString().slice(0, 10), expirationDate: exp.toISOString().slice(0, 10), status: 'Active' }, ...prev]);
      showToast(`${plan.tier} EV Service Pass activated!`); setActiveTab('packages');
    } else {
      openPaymentModal(`${plan.tier} EV Service Pass (${plan.durationDays} Days)`, String(plan.price));
    }
  };

  const addToCart = (product: EVProduct) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) return prev.map((item) => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      return [...prev, { product, quantity: 1 }];
    });
    showToast(`Added ${product.name} to cart.`);
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) => prev.map((item) => item.product.id === productId ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item).filter((item) => item.quantity > 0));
  };

  const cartTotalEtb = useMemo(() => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0), [cart]);
  const filteredProducts = useMemo(() => EV_CATALOG_PRODUCTS.filter((prod) => {
    const matchesCat = selectedCatalogFilter === 'All' || prod.category === selectedCatalogFilter;
    const matchesSearch = prod.name.toLowerCase().includes(searchQuery.toLowerCase()) || prod.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  }), [selectedCatalogFilter, searchQuery]);

  const renderCategoryIcon = (iconName: string) => {
    const props = { className: 'w-5 h-5 text-[#D4AF37]' };
    switch (iconName) {
      case 'Bike': return <Bike {...props} />;
      case 'Zap': return <Zap {...props} />;
      case 'Car': return <Car {...props} />;
      case 'Wrench': return <Wrench {...props} />;
      case 'Building2': return <Building2 {...props} />;
      case 'Cpu': return <Cpu {...props} />;
      default: return <BatteryCharging {...props} />;
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] text-[#0B192C] flex flex-col justify-center items-center px-5 py-10 font-sans">
        <div className="w-full max-w-md">
          <div className="text-center mb-7">
            <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-[#0B192C] via-[#13294B] to-[#059669] flex items-center justify-center shadow-lg border border-[#D4AF37]/40">
              <Zap className="w-8 h-8 text-[#D4AF37]" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#0B192C]">KJ EV MOBILITY</h1>
            <p className="text-sm text-slate-500 mt-1 font-medium">Your Future, Your Electric Mobility.</p>
          </div>
          <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-6">
            <div className="grid grid-cols-2 bg-[#F1F5F9] p-1.5 rounded-2xl mb-6">
              <button type="button" onClick={() => { setAuthMode('login'); setAuthError(''); }} className={`py-2.5 text-sm font-bold rounded-xl transition-all ${authMode === 'login' ? 'bg-white text-[#0B192C] shadow-sm' : 'text-slate-500'}`}>Login</button>
              <button type="button" onClick={() => { setAuthMode('register'); setAuthError(''); }} className={`py-2.5 text-sm font-bold rounded-xl transition-all ${authMode === 'register' ? 'bg-white text-[#0B192C] shadow-sm' : 'text-slate-500'}`}>Register</button>
            </div>
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#0B192C] mb-1.5">Mobile number</label>
                <input type="tel" placeholder="09xxxxxxxx" value={mobileInput} onChange={(e) => setMobileInput(e.target.value)} className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 text-sm font-medium" />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0B192C] mb-1.5">{authMode === 'register' ? 'Create password' : 'Password'}</label>
                <input type="password" placeholder="At least 6 characters" value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 text-sm font-medium" />
              </div>
              {authMode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-[#0B192C] mb-1.5">Confirm password</label>
                    <input type="password" placeholder="Enter password again" value={confirmPasswordInput} onChange={(e) => setConfirmPasswordInput(e.target.value)} className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 text-sm font-medium" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#0B192C] mb-1.5">Fleet invitation code (optional)</label>
                    <input type="text" value={inviteCodeInput} onChange={(e) => setInviteCodeInput(e.target.value)} className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 text-sm font-semibold text-slate-700" />
                  </div>
                </>
              )}
              {authError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" /><span>{authError}</span>
                </div>
              )}
              <button type="submit" disabled={authLoading} className="w-full py-4 mt-2 rounded-2xl bg-gradient-to-r from-[#F59E0B] via-[#FBBF24] to-[#D97706] text-[#0B192C] font-extrabold text-sm tracking-wide shadow-md">
                {authLoading ? 'PLEASE WAIT...' : authMode === 'register' ? 'CREATE ACCOUNT' : 'LOGIN TO STOREFRONT'}
              </button>
            </form>
            <div className="mt-4 pt-4 border-t border-slate-100 text-center">
              <button type="button" onClick={() => { setIsAuthenticated(true); showToast('Entered KJ EV Mobility Storefront'); }} className="text-xs font-bold text-[#059669] hover:underline">
                Continue with Instant Store Demo →
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-[#0B192C] pb-24 font-sans">
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md bg-[#0B192C] text-white px-4 py-3 rounded-2xl shadow-2xl border border-[#D4AF37]/50 flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" /><span>{toastMessage}</span>
        </div>
      )}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80 px-4 py-3">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0B192C] to-[#059669] flex items-center justify-center shadow border border-[#D4AF37]/50">
              <Zap className="w-5 h-5 text-[#D4AF37]" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-[#0B192C] leading-none">KJ EV MOBILITY</h1>
              <span className="text-[11px] font-semibold text-[#059669]">Ethiopia EV Store & Charging Hub</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setIsAdminMode(!isAdminMode)} className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border ${isAdminMode ? 'bg-[#0B192C] text-[#D4AF37] border-[#D4AF37]' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>
              {isAdminMode ? 'Admin ON' : 'Staff Verify'}
            </button>
            <button type="button" onClick={() => setShowCartDrawer(true)} className="relative p-2 rounded-xl bg-[#0B192C] text-white">
              <ShoppingBag className="w-4 h-4 text-[#D4AF37]" />
              {cart.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#059669] text-white text-[10px] font-extrabold flex items-center justify-center border-2 border-white">
                  {cart.reduce((acc, i) => acc + i.quantity, 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 pt-4 space-y-5">
        {activeTab === 'home' && (
          <>
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B192C] via-[#102542] to-[#064E3B] p-6 text-white shadow-xl border border-[#D4AF37]/40">
              <div className="flex items-center gap-2 text-xs font-extrabold tracking-wider text-[#FBBF24] uppercase">
                <Wallet className="w-4 h-4" /><span>STORE WALLET & CHARGING CREDIT</span>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-lg font-extrabold text-[#FBBF24]">ETB</span>
                <span className="text-3xl font-black tracking-tight">{storeCreditBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <p className="text-[11px] text-slate-300 mt-2">Use verified CBE or Telebirr store credits for EV passes, spare parts, and showroom orders.</p>
            </section>

            <section className="grid grid-cols-3 gap-2.5">
              <button type="button" onClick={() => openPaymentModal('Store Credit Top-Up', '1500')} className="py-3 px-2 rounded-2xl bg-gradient-to-b from-[#FBBF24] to-[#F59E0B] text-[#0B192C] font-extrabold text-xs shadow-md flex flex-col items-center justify-center gap-1">
                <Wallet className="w-4 h-4" /><span>Deposit Credit</span>
              </button>
              <button type="button" onClick={() => setShowCartDrawer(true)} className="py-3 px-2 rounded-2xl bg-[#1D4ED8] text-white font-extrabold text-xs shadow-md flex flex-col items-center justify-center gap-1">
                <ShoppingBag className="w-4 h-4" /><span>EV Checkout</span>
              </button>
              <a href="https://t.me/+65O7Nnj3YyBlN2I8" target="_blank" rel="noopener noreferrer" className="py-3 px-2 rounded-2xl bg-[#0284C7] text-white font-extrabold text-xs shadow-md flex flex-col items-center justify-center gap-1 text-center">
                <Send className="w-4 h-4" /><span>Telegram Group</span>
              </a>
            </section>

            <section className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200/80 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#0B192C]">Official Payment Methods (ETB)</h2>
                <button type="button" onClick={() => openPaymentModal('Store Credit Top-Up', '1500')} className="text-xs font-bold text-[#059669] hover:underline">Submit Receipt →</button>
              </div>
              <div className="space-y-2.5">
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="inline-block px-2 py-0.5 rounded-md bg-[#0B192C] text-[#D4AF37] text-[10px] font-bold mb-1">Commercial Bank of Ethiopia (CBE)</span>
                    <p className="text-xs font-extrabold text-[#0B192C]">Acc: {PAYMENT_ACCOUNTS.CBE.accountNumber}</p>
                    <p className="text-[11px] text-slate-600">Name: <strong>{PAYMENT_ACCOUNTS.CBE.accountName}</strong></p>
                  </div>
                  <button type="button" onClick={() => handleCopy(PAYMENT_ACCOUNTS.CBE.accountNumber, 'cbe-home', 'CBE Account')} className="px-3 py-2 rounded-xl bg-amber-100 text-[#0B192C] text-xs font-extrabold flex items-center gap-1">
                    {copiedKey === 'cbe-home' ? <Check className="w-3.5 h-3.5 text-[#059669]" /> : <Copy className="w-3.5 h-3.5" />}<span>Copy</span>
                  </button>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-50/60 border border-emerald-200 flex items-center justify-between">
                  <div>
                    <span className="inline-block px-2 py-0.5 rounded-md bg-[#059669] text-white text-[10px] font-bold mb-1">Telebirr Mobile Money</span>
                    <p className="text-xs font-extrabold text-[#0B192C]">Number: {PAYMENT_ACCOUNTS.Telebirr.accountNumber}</p>
                    <p className="text-[11px] text-slate-600">Name: <strong>{PAYMENT_ACCOUNTS.Telebirr.accountName}</strong></p>
                  </div>
                  <button type="button" onClick={() => handleCopy(PAYMENT_ACCOUNTS.Telebirr.accountNumber, 'telebirr-home', 'Telebirr Number')} className="px-3 py-2 rounded-xl bg-[#059669] text-white text-xs font-extrabold flex items-center gap-1">
                    {copiedKey === 'telebirr-home' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}<span>Copy</span>
                  </button>
                </div>
              </div>
            </section>

            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#0B192C]">EV Business Categories (8)</h2>
                <span className="text-[11px] font-semibold text-slate-500">Tap for specs</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {EV_CATEGORIES.map((cat) => (
                  <button key={cat.id} type="button" onClick={() => setSelectedCategory(cat)} className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-sm text-left hover:border-[#D4AF37] transition">
                    <div className="w-9 h-9 rounded-xl bg-[#0B192C] flex items-center justify-center mb-2.5">{renderCategoryIcon(cat.iconName)}</div>
                    <h3 className="text-xs font-extrabold text-[#0B192C] leading-snug">{cat.title}</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{cat.subtitle}</p>
                  </button>
                ))}
              </div>
            </section>

            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#0B192C]">EV Storefront & Equipment</h2>
                <span className="text-xs font-bold text-[#059669]">{filteredProducts.length} items</span>
              </div>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input type="text" placeholder="Search scooters, batteries, chargers..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-slate-200 text-xs font-medium" />
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {['All', ...EV_CATEGORIES.slice(0, 6).map((c) => c.title)].map((catName) => (
                  <button key={catName} type="button" onClick={() => setSelectedCatalogFilter(catName)} className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap ${selectedCatalogFilter === catName ? 'bg-[#0B192C] text-[#D4AF37]' : 'bg-white text-slate-600 border border-slate-200'}`}>{catName}</button>
                ))}
              </div>
              <div className="space-y-3">
                {filteredProducts.map((product) => (
                  <div key={product.id} className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200/80 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#059669]">{product.category}</span>
                        <h3 className="text-sm font-extrabold text-[#0B192C]">{product.name}</h3>
                        <p className="text-[11px] text-slate-500 mt-0.5">{product.specs}</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-[#059669] text-[10px] font-bold whitespace-nowrap">{product.stock}</span>
                    </div>
                    <p className="text-xs text-slate-600">{product.description}</p>
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Store Price</span>
                        <span className="text-sm font-black text-[#0B192C]">{formatETB(product.price)}</span>
                      </div>
                      <button type="button" onClick={() => addToCart(product)} className="px-4 py-2 rounded-xl bg-[#0B192C] text-[#D4AF37] text-xs font-extrabold">+ Add to Cart</button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black text-[#0B192C]">EV Service & Charging Plans</h2>
                <button type="button" onClick={() => setActiveTab('packages')} className="text-xs font-extrabold text-[#D97706] hover:underline">My packages &gt;</button>
              </div>
              <div className="space-y-3.5">
                {VIP_SERVICE_PLANS.map((plan) => (
                  <div key={plan.id} className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200/90 space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-base font-black text-[#0B192C]">{plan.tier}</h3>
                        <p className="text-lg font-black text-[#1D4ED8] mt-0.5">{formatETB(plan.price)}</p>
                      </div>
                      <div className="px-3.5 py-1.5 rounded-2xl bg-[#0B192C] text-center">
                        <span className="block text-[9px] font-bold tracking-wider text-slate-300 uppercase">DURATION</span>
                        <span className="text-xs font-extrabold text-[#FBBF24]">{plan.durationDays} Days</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 bg-slate-50 rounded-2xl p-3 border border-slate-100 divide-x divide-slate-200 text-center">
                      <div className="px-2">
                        <span className="block text-[11px] font-medium text-slate-500">Charging Bundle</span>
                        <span className="text-xs font-extrabold text-[#059669] mt-0.5 block">{plan.chargingCredits}</span>
                      </div>
                      <div className="px-2">
                        <span className="block text-[11px] font-medium text-slate-500">Store Perk</span>
                        <span className="text-xs font-extrabold text-[#0B192C] mt-0.5 block">{plan.serviceDiscount}</span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600">{plan.description}</p>
