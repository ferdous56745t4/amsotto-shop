'use client';

import { useEffect, useState } from 'react';
import { trackAdvancedEvent } from '@/components/FacebookPixel';
import { ShieldCheck, Truck, Home, Phone, User, ShoppingBag, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function ThankYouPage() {
  const params = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await fetch(`/api/orders/${params.id}`);
        const json = await res.json();
        
        if (json.success) {
          const orderData = json.data;
          setOrder(orderData);
          
          // Trigger Facebook Pixel Purchase Event
          trackAdvancedEvent('Purchase', { 
            value: orderData.totalPrice, 
            currency: 'BDT',
            content_type: 'product',
            content_name: orderData.productName,
            num_items: orderData.quantity,
            category_name: 'Food & Groceries',
            total: orderData.totalPrice,
            order_id: orderData._id
          }, { name: orderData.customerName, phone: orderData.phoneNumber });

          // Custom events logic based on user history and order value
          const previousOrdersCount = parseInt(localStorage.getItem('orderCount') || '0', 10);
          
          // Check if we already incremented the order count for this session to avoid double firing
          // By storing this order ID in a processed list in localstorage
          const processedOrders = JSON.parse(localStorage.getItem('processedOrders') || '[]');
          
          if (!processedOrders.includes(orderData._id)) {
            if (previousOrdersCount === 0) {
              trackAdvancedEvent('FirstTimeBuyer');
            } else {
              trackAdvancedEvent('ReturningCustomer');
              if (previousOrdersCount >= 2) trackAdvancedEvent('FrequentShopper');
              if (previousOrdersCount >= 5) trackAdvancedEvent('VIPClient');
            }

            if (orderData.totalPrice >= 3000) {
              trackAdvancedEvent('BigWhale', { value: orderData.totalPrice, currency: 'BDT' });
            }

            localStorage.setItem('orderCount', (previousOrdersCount + 1).toString());
            processedOrders.push(orderData._id);
            localStorage.setItem('processedOrders', JSON.stringify(processedOrders));
          }
        } else {
          setError('Order not found');
        }
      } catch (err) {
        setError('Error fetching order details');
      } finally {
        setLoading(false);
      }
    };
    
    if (params.id) {
      fetchOrder();
    }
  }, [params.id]);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>লোড হচ্ছে...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <p style={{ fontSize: '1.2rem', color: '#ef4444', marginBottom: '20px' }}>{error}</p>
        <Link href="/" className="btn-outline-gold" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <ArrowLeft size={20} /> হোম পেজে ফিরে যান
        </Link>
      </div>
    );
  }

  const deliveryCharge = order.deliveryZone === 'dhaka' ? 60 : 120;
  const productPrice = (order.totalPrice - deliveryCharge) / order.quantity;

  return (
    <main style={{ minHeight: '100vh', padding: '60px 20px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div className="container" style={{ maxWidth: '700px' }}>
        <div className="glass-card-premium" style={{ border: '1px solid #10b981' }}>
          
          {/* Header Success Section */}
          <div style={{ textAlign: 'center', padding: '20px', background: 'rgba(16, 185, 129, 0.1)', borderBottom: '1px solid rgba(16, 185, 129, 0.3)', borderTopLeftRadius: '24px', borderTopRightRadius: '24px' }}>
            <div style={{ background: 'rgba(16, 185, 129, 0.2)', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 10px' }}>
              <ShieldCheck size={32} color="#10b981" />
            </div>
            <h1 style={{ fontSize: '2rem', marginBottom: '5px', color: 'white' }}>ধন্যবাদ!</h1>
            <p style={{ fontSize: '1rem', lineHeight: '1.4', color: '#a7f3d0' }}>আপনার অর্ডারটি সফলভাবে গ্রহণ করা হয়েছে।</p>
          </div>

          {/* Order Details Section */}
          <div style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '1.1rem', color: 'var(--text-muted)', marginBottom: '15px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '8px' }}>অর্ডার বিবরণী (Order #{order._id.slice(-6).toUpperCase()})</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <User size={20} color="#fbbf24" style={{ marginTop: '2px' }} />
                <div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0' }}>নাম</p>
                  <p style={{ fontSize: '1rem', color: 'white' }}>{order.customerName}</p>
                </div>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <Phone size={20} color="#fbbf24" style={{ marginTop: '2px' }} />
                <div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0' }}>ফোন নাম্বার</p>
                  <p style={{ fontSize: '1rem', color: 'white' }}>{order.phoneNumber}</p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <Home size={20} color="#fbbf24" style={{ marginTop: '2px' }} />
                <div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0' }}>ঠিকানা</p>
                  <p style={{ fontSize: '1rem', color: 'white' }}>{order.address}</p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <ShoppingBag size={20} color="#fbbf24" style={{ marginTop: '2px' }} />
                <div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0' }}>পণ্য</p>
                  <p style={{ fontSize: '1rem', color: 'white' }}>{order.productName} (x{order.quantity})</p>
                </div>
              </div>
            </div>

            {/* Price Breakdown */}
            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '15px', borderRadius: '12px', border: '1px dashed rgba(217, 119, 6, 0.5)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                <span>পণ্যের দাম:</span>
                <strong style={{ color: 'white' }}>৳ {productPrice * order.quantity}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Truck size={14} /> ডেলিভারি চার্জ:</span>
                <strong style={{ color: 'white' }}>৳ {deliveryCharge}</strong>
              </div>
              <hr style={{ borderTop: '1px solid rgba(255,255,255,0.1)', margin: '10px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem' }}>
                <strong className="text-gradient-gold">সর্বমোট:</strong>
                <strong className="text-gradient-gold">৳ {order.totalPrice}</strong>
              </div>
            </div>
            
            <div style={{ textAlign: 'center', marginTop: '40px' }}>
              <Link href="/" className="btn-outline-gold" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', padding: '15px 30px', fontSize: '1.1rem' }}>
                <ArrowLeft size={20} /> হোম পেজে ফিরে যান
              </Link>
            </div>

          </div>
        </div>
      </div>
    </main>
  );
}
