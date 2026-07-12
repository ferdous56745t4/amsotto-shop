'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { trackEvent, trackAdvancedEvent } from '@/components/FacebookPixel';
import { Leaf, Star, ShieldCheck, Heart, ShoppingBag, Truck, ThumbsUp, Medal, Quote, Headset, Lock } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const [products, setProducts] = useState([
    { _id: 'demo-1', name: 'সাতক্ষীরার প্রিমিয়াম আমসত্ত্ব', weight: '৫০০ গ্রাম', price: 650 },
    { _id: 'demo-2', name: 'সাতক্ষীরার প্রিমিয়াম আমসত্ত্ব', weight: '১ কেজি', price: 1250 }
  ]);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    productId: 'demo-1',
    quantity: 1,
    deliveryZone: 'dhaka'
  });
  const [loading, setLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastData, setToastData] = useState({ name: '', time: '' });

  useEffect(() => {
    // TimeOnPage logic
    const timer = setTimeout(() => {
      trackAdvancedEvent('TimeOnPage', { time_spent: 15 });
    }, 15000);

    // PageScroll logic
    let scrollFired = false;
    const handleScroll = () => {
      if (!scrollFired) {
        const scrollPosition = window.scrollY + window.innerHeight;
        const pageHeight = document.documentElement.scrollHeight;
        if (scrollPosition > pageHeight * 0.5) {
          trackAdvancedEvent('PageScroll', { scroll_depth: '50%' });
          scrollFired = true;
          window.removeEventListener('scroll', handleScroll);
        }
      }
    };
    window.addEventListener('scroll', handleScroll);

    // Live Toast Logic
    const names = ['রহিম', 'করিম', 'সাদিয়া', 'রাফসান', 'ফারহানা', 'আবির', 'তাসনিম', 'নয়ন'];
    const locations = ['ঢাকা', 'চট্টগ্রাম', 'সিলেট', 'খুলনা', 'রাজশাহী', 'বরিশাল'];
    
    const showRandomToast = () => {
      const randomName = names[Math.floor(Math.random() * names.length)];
      const randomLoc = locations[Math.floor(Math.random() * locations.length)];
      const randomTime = Math.floor(Math.random() * 15) + 1;
      
      setToastData({ name: `${randomName} (${randomLoc})`, time: `${randomTime} মিনিট আগে` });
      setShowToast(true);
      
      setTimeout(() => {
        setShowToast(false);
      }, 5000);
    };

    let toastInterval;
    const toastTimeout = setTimeout(() => {
      showRandomToast();
      toastInterval = setInterval(showRandomToast, 20000);
    }, 10000);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', handleScroll);
      clearTimeout(toastTimeout);
      if (toastInterval) clearInterval(toastInterval);
    };
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('/api/products');
        const json = await res.json();
        if (json.success && json.data.length > 0) {
          setProducts(json.data);
          setFormData(prev => ({ ...prev, productId: json.data[0]._id }));
          
          // Fire ViewContent when products load
          trackAdvancedEvent('ViewContent', {
            content_ids: json.data.map(p => p._id),
            content_type: 'product',
            content_name: 'Premium Amsotto Landing Page',
            currency: 'BDT'
          });
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    };
    fetchProducts();
  }, []);

  const selectedProduct = products.find(p => p._id === formData.productId);
  const productPrice = selectedProduct ? selectedProduct.price : 0;
  const deliveryCharge = formData.deliveryZone === 'dhaka' ? 60 : 120;
  const totalPrice = (productPrice * formData.quantity) + deliveryCharge;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    
    // Fire AddToCart when a product is selected
    if (e.target.name === 'productId') {
      const p = products.find(prod => prod._id === e.target.value);
      if (p) {
        trackAdvancedEvent('AddToCart', {
          content_ids: [p._id],
          content_type: 'product',
          content_name: p.name,
          value: p.price,
          currency: 'BDT',
          category_name: 'Food & Groceries'
        });
      }
    }
  };

  const handleFocus = () => {
    trackAdvancedEvent('InitiateCheckout', {
      content_ids: [formData.productId],
      content_type: 'product',
      num_items: formData.quantity,
      value: totalPrice,
      currency: 'BDT',
      category_name: 'Food & Groceries'
    }, { name: formData.name, phone: formData.phone });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: formData.name,
          phoneNumber: formData.phone,
          address: formData.address,
          deliveryZone: formData.deliveryZone,
          productName: selectedProduct ? selectedProduct.name : 'Amsotto',
          quantity: formData.quantity,
          totalPrice: totalPrice
        })
      });
      const json = await res.json();
      if (json.success) {
        router.push(`/thank-you/${json.data._id}`);
      } else {
        alert(`সার্ভার এরর: ${json.message}`);
      }
    } catch (error) {
      alert(`দুঃখিত, কোনো সমস্যা হয়েছে। এরর: ${error.message}`);
    }
    setLoading(false);
  };

  const scrollToForm = () => {
    document.getElementById('order-section').scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main>
      {/* Hero Section */}
      <section id="hero-section" style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        padding: '20px 0 30px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Glow Effects */}
        <div style={{ position: 'absolute', top: '0%', left: '0%', width: '300px', height: '300px', background: 'var(--primary)', filter: 'blur(150px)', opacity: 0.3, borderRadius: '50%' }}></div>
        
        <div className="container" style={{ position: 'relative', zIndex: 10, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '30px' }}>
          
          {/* Main Hero Content */}
          <div style={{ width: '100%', maxWidth: '700px', margin: '0 auto', textAlign: 'left' }}>
            <h1 className="text-gradient-gold" style={{ fontSize: '1.4rem', marginBottom: '10px', fontWeight: '700', letterSpacing: '1px' }}>Premium ShopBD</h1>
            <h2 style={{ fontSize: '2.5rem', color: 'var(--text-main)', marginBottom: '25px', fontWeight: '700', lineHeight: '1.3' }}>
              আসল ও সুস্বাদু<br/>
              <span className="text-gradient">সাতক্ষীরার প্রিমিয়াম আমসত্ত্ব</span>
            </h2>

            {/* Hero Image - Inserted exactly as requested */}
            <div style={{ position: 'relative', marginBottom: '30px', width: '100%' }}>
              <div style={{ position: 'absolute', inset: '-15px', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', filter: 'blur(30px)', opacity: 0.4, borderRadius: '50%' }}></div>
              <img src="/images/amsotto-1.jpg" alt="Premium Amsotto" className="float-anim" style={{ width: '100%', borderRadius: '20px', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.1)', boxShadow: '0 15px 40px rgba(0,0,0,0.5)', position: 'relative', zIndex: 2, maxHeight: '400px' }} onError={(e) => { e.target.src = 'https://via.placeholder.com/600x450/064e3b/ffffff?text=Hero+Image'; }} />
            </div>

            <p style={{ fontSize: '1.15rem', color: 'var(--text-muted)', marginBottom: '30px', lineHeight: '1.6' }}>
              ১০০% খাঁটি, অর্গানিক এবং কোনো রকম কেমিক্যাল ছাড়া প্রাকৃতিকভাবে তৈরি। 
              সাতক্ষীরার সেরা মিষ্টি আমের অতুলনীয় স্বাদ উপভোগ করুন বছরজুড়েই।
            </p>
            
            <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
              <button onClick={scrollToForm} className="btn-glow" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', fontSize: '1.1rem' }}>
                <ShoppingBag size={20} /> অর্ডার করুন
              </button>
              <button onClick={() => document.getElementById('features-section').scrollIntoView({ behavior: 'smooth' })} className="btn-outline-gold" style={{ padding: '12px 24px', fontSize: '1.1rem' }}>
                বিস্তারিত
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* Trust Badges */}
      <section className="container" style={{ padding: '20px 0 40px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
          <div className="trust-badge float-anim" style={{ animationDelay: '0s' }}>
            <Truck size={36} color="#fbbf24" style={{ margin: '0 auto 15px' }} />
            <h4 style={{ color: 'white', marginBottom: '5px', fontSize: '1.2rem' }}>ক্যাশ অন ডেলিভারি</h4>
            <p style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>পণ্য হাতে পেয়ে টাকা দিন</p>
          </div>
          <div className="trust-badge float-anim" style={{ animationDelay: '1s' }}>
            <Medal size={36} color="#10b981" style={{ margin: '0 auto 15px' }} />
            <h4 style={{ color: 'white', marginBottom: '5px', fontSize: '1.2rem' }}>১০০% গ্যারান্টি</h4>
            <p style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>সেরা মানের নিশ্চয়তা</p>
          </div>
          <div className="trust-badge float-anim" style={{ animationDelay: '2s' }}>
            <ThumbsUp size={36} color="#fbbf24" style={{ margin: '0 auto 15px' }} />
            <h4 style={{ color: 'white', marginBottom: '5px', fontSize: '1.2rem' }}>দ্রুত ডেলিভারি</h4>
            <p style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>সারা বাংলাদেশে</p>
          </div>
          <div className="trust-badge float-anim" style={{ animationDelay: '3s' }}>
            <Leaf size={36} color="#10b981" style={{ margin: '0 auto 15px' }} />
            <h4 style={{ color: 'white', marginBottom: '5px', fontSize: '1.2rem' }}>কেমিক্যাল মুক্ত</h4>
            <p style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>সম্পূর্ণ অর্গানিক</p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features-section" className="container" style={{ padding: '60px 0 20px' }}>
        <div style={{ textAlign: 'center', marginBottom: '50px', position: 'relative' }}>
          {/* Glowing background orb */}
          <div style={{ position: 'absolute', top: '40%', left: '50%', transform: 'translate(-50%, -50%)', width: '250px', height: '80px', background: 'rgba(217, 119, 6, 0.4)', filter: 'blur(40px)', borderRadius: '50%', zIndex: 0 }}></div>
          
          <div style={{ position: 'relative', zIndex: 1, display: 'inline-block', background: 'rgba(2, 44, 34, 0.6)', border: '1px solid rgba(217, 119, 6, 0.3)', padding: '15px 40px', borderRadius: '50px', backdropFilter: 'blur(10px)', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', marginBottom: '20px' }}>
            <h2 className="text-gradient-gold" style={{ fontSize: '2.2rem', margin: '0' }}>কেন আমাদের আমসত্ত্ব সেরা?</h2>
          </div>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', position: 'relative', zIndex: 1 }}>আমরা গুণগত মানের সাথে কখনোই আপোষ করি না।</p>
        </div>
        
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '40px', alignItems: 'center' }}>
          
          {/* Left Side: Premium Image Presentation */}
          <div style={{ flex: '1 1 400px', position: 'relative', padding: '20px' }}>
            <div style={{ position: 'absolute', inset: '0', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', filter: 'blur(40px)', opacity: 0.3, borderRadius: '50%' }}></div>
            
            <img src="/images/amsotto-2.jpg" alt="Amsotto Features" className="float-anim" style={{ width: '100%', borderRadius: '24px', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.15)', position: 'relative', zIndex: 2, boxShadow: '0 25px 50px rgba(0,0,0,0.5)', maxHeight: '500px' }} onError={(e) => { e.target.src = 'https://via.placeholder.com/500x500/064e3b/ffffff?text=Feature+Banner'; }} />
            
            {/* Floating Guarantee Badge */}
            <div className="glass-card-premium float-anim" style={{ position: 'absolute', bottom: '0px', right: '0px', zIndex: 3, padding: '15px 25px', display: 'flex', alignItems: 'center', gap: '15px', animationDelay: '1.5s', borderRadius: '16px', border: '1px solid rgba(217,119,6,0.4)', background: 'rgba(2,44,34,0.9)', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
              <div style={{ background: 'rgba(217,119,6,0.2)', padding: '10px', borderRadius: '50%' }}>
                <Star fill="#fbbf24" color="#fbbf24" size={28} />
              </div>
              <div>
                <h4 style={{ color: 'white', margin: 0, fontSize: '1.2rem' }}>সেরা কোয়ালিটি</h4>
                <p style={{ color: 'var(--secondary)', margin: 0, fontSize: '1rem', fontWeight: 'bold' }}>১০০% গ্যারান্টি</p>
              </div>
            </div>
          </div>

          {/* Right Side: Feature Cards Grid */}
          <div style={{ flex: '1 1 500px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '25px' }}>
            <div className="glass-card-premium float-anim" style={{ animationDelay: '0s', textAlign: 'center', padding: '25px 20px' }}>
              <div style={{ width: '70px', height: '70px', margin: '0 auto 15px', background: 'rgba(16,185,129,0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(16,185,129,0.3)' }}>
                <Leaf size={32} color="#10b981" />
              </div>
              <h3 style={{ marginBottom: '10px', fontSize: '1.3rem', color: 'white' }}>১০০% অর্গানিক</h3>
              <p style={{ color: 'var(--text-muted)', lineHeight: '1.5', fontSize: '0.95rem' }}>কেমিক্যাল বা প্রিজারভেটিভ ছাড়া সম্পূর্ণ প্রাকৃতিকভাবে তৈরি।</p>
            </div>
            
            <div className="glass-card-premium float-anim" style={{ animationDelay: '1s', textAlign: 'center', padding: '25px 20px' }}>
              <div style={{ width: '70px', height: '70px', margin: '0 auto 15px', background: 'rgba(217,119,6,0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(217,119,6,0.3)' }}>
                <Star size={32} color="#fbbf24" />
              </div>
              <h3 style={{ marginBottom: '10px', fontSize: '1.3rem', color: 'white' }}>প্রিমিয়াম কোয়ালিটি</h3>
              <p style={{ color: 'var(--text-muted)', lineHeight: '1.5', fontSize: '0.95rem' }}>বাছাই করা সেরা আম থেকে নিজস্ব তত্ত্বাবধানে তৈরি।</p>
            </div>
            
            <div className="glass-card-premium float-anim" style={{ animationDelay: '2s', textAlign: 'center', padding: '25px 20px' }}>
              <div style={{ width: '70px', height: '70px', margin: '0 auto 15px', background: 'rgba(16,185,129,0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(16,185,129,0.3)' }}>
                <Heart size={32} color="#10b981" />
              </div>
              <h3 style={{ marginBottom: '10px', fontSize: '1.3rem', color: 'white' }}>অতুলনীয় স্বাদ</h3>
              <p style={{ color: 'var(--text-muted)', lineHeight: '1.5', fontSize: '0.95rem' }}>মুখে দিলেই মিলিয়ে যাওয়ার মতো খাঁটি আমের স্বাদ।</p>
            </div>

            <div className="glass-card-premium float-anim" style={{ animationDelay: '3s', textAlign: 'center', padding: '25px 20px' }}>
              <div style={{ width: '70px', height: '70px', margin: '0 auto 15px', background: 'rgba(217,119,6,0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(217,119,6,0.3)' }}>
                <ShieldCheck size={32} color="#fbbf24" />
              </div>
              <h3 style={{ marginBottom: '10px', fontSize: '1.3rem', color: 'white' }}>মান নিয়ন্ত্রণ</h3>
              <p style={{ color: 'var(--text-muted)', lineHeight: '1.5', fontSize: '0.95rem' }}>ধুলাবালি মুক্ত পরিবেশে শুকিয়ে যত্ন সহকারে প্যাকেজিং করা হয়।</p>
            </div>
          </div>
        </div>
        
        {/* Added CTA Button below features */}
        <div style={{ textAlign: 'center', margin: '30px 0' }}>
          <button onClick={scrollToForm} className="btn-glow" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '18px 45px', fontSize: '1.5rem', boxShadow: '0 15px 40px rgba(16,185,129,0.5)', width: '90%', maxWidth: '400px' }}>
            <ShoppingBag size={28} /> এখনই অর্ডার করুন
          </button>
        </div>
      </section>

      {/* Main Order Section */}
      <section id="order-section" className="container" style={{ padding: '40px 0 80px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '50px', alignItems: 'center' }}>
          
          {/* Images Section */}
          <div style={{ flex: '1 1 450px' }}>
            <div style={{ position: 'relative' }}>
              <div style={{ position: 'absolute', inset: '-10px', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', filter: 'blur(20px)', opacity: 0.3, borderRadius: '24px' }}></div>
              <div className="glass-card-premium" style={{ padding: '10px', marginBottom: '15px' }}>
                <img src="/images/amsotto-3.jpg" alt="Premium Amsotto 3" style={{ width: '100%', borderRadius: '16px', objectFit: 'cover', maxHeight: '400px' }} onError={(e) => { e.target.src = 'https://via.placeholder.com/600x400/064e3b/ffffff?text=Image+3'; }} />
              </div>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px' }}>
               <img src="/images/amsotto-4.jpg" alt="Premium Amsotto 4" className="glass-card-premium float-anim" style={{ width: '100%', borderRadius: '12px', objectFit: 'cover', height: '140px', padding: '5px', animationDelay: '0.5s' }} onError={(e) => { e.target.src = 'https://via.placeholder.com/200x200/064e3b/ffffff?text=Image+4'; }} />
               <img src="/images/amsotto-5.jpg" alt="Premium Amsotto 5" className="glass-card-premium float-anim" style={{ width: '100%', borderRadius: '12px', objectFit: 'cover', height: '140px', padding: '5px', animationDelay: '1s' }} onError={(e) => { e.target.src = 'https://via.placeholder.com/200x200/064e3b/ffffff?text=Image+5'; }} />
               <img src="/images/amsotto-6.jpg" alt="Premium Amsotto 6" className="glass-card-premium float-anim" style={{ width: '100%', borderRadius: '12px', objectFit: 'cover', height: '140px', padding: '5px', animationDelay: '1.5s' }} onError={(e) => { e.target.src = 'https://via.placeholder.com/200x200/064e3b/ffffff?text=Image+6'; }} />
            </div>
          </div>

          {/* Form Section */}
          <div style={{ flex: '1 1 450px' }}>
            <div className="glass-card-premium" style={{ border: '1px solid rgba(217, 119, 6, 0.3)' }}>
              <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                <h2 className="text-gradient-gold" style={{ fontSize: '2rem', marginBottom: '0' }}>অর্ডার করতে ফর্মটি পূরণ করুন</h2>
              </div>
              
              <form onSubmit={handleSubmit} onFocusCapture={handleFocus}>
                  <div className="input-group">
                    <label className="input-label">আপনার নাম</label>
                    <input type="text" name="name" className="input-field" value={formData.name} onChange={handleChange} required placeholder="মো. আব্দুর রহমান" />
                  </div>
                  
                  <div className="input-group">
                    <label className="input-label">মোবাইল নাম্বার</label>
                    <input type="tel" name="phone" className="input-field" value={formData.phone} onChange={handleChange} required placeholder="017XXXXXXX" />
                  </div>

                  <div className="input-group">
                    <label className="input-label">সম্পূর্ণ ঠিকানা</label>
                    <input type="text" name="address" className="input-field" value={formData.address} onChange={handleChange} required placeholder="বাড়ি নং, রোড নং, এলাকা, জেলা" />
                  </div>

                  <div className="input-group">
                    <label className="input-label" style={{ marginBottom: '15px', display: 'block' }}>পরিমাণ নির্বাচন করুন</label>
                    {products.length === 0 ? (
                      <p style={{ color: '#fbbf24', fontSize: '0.9rem' }}>Products loading or not set up in admin yet...</p>
                    ) : (
                      <div className="radio-card-container">
                        {products.map((p, index) => (
                          <label key={p._id} className={`radio-card-label ${formData.productId === p._id ? 'selected' : ''}`}>
                            <input 
                              type="radio" 
                              name="productId" 
                              value={p._id} 
                              checked={formData.productId === p._id} 
                              onChange={handleChange} 
                            />
                            <img src={p.imageUrl || `/images/amsotto-${(index % 6) + 1}.jpg`} alt={p.name} className="radio-card-img" onError={(e) => { e.target.src = 'https://via.placeholder.com/60/064e3b/ffffff?text=Img'; }} />
                            <div className="radio-card-info">
                              <div className="radio-card-title">{p.name} ({p.weight}) x 1</div>
                              <div className="radio-card-price">{p.price}৳</div>
                            </div>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="input-group">
                    <label className="input-label">ডেলিভারি এরিয়া</label>
                    <select name="deliveryZone" className="input-field" value={formData.deliveryZone} onChange={handleChange}>
                      <option value="dhaka">ঢাকার ভিতরে (৳৬০)</option>
                      <option value="outside">ঢাকার বাইরে (৳১২০)</option>
                    </select>
                  </div>

                  <div style={{ marginTop: '30px', padding: '20px', background: 'rgba(0,0,0,0.3)', borderRadius: '16px', border: '1px dashed rgba(217, 119, 6, 0.5)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', color: 'var(--text-muted)' }}>
                      <span>পণ্যের দাম:</span>
                      <strong style={{ color: 'white' }}>৳ {productPrice * formData.quantity}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', color: 'var(--text-muted)' }}>
                      <span>ডেলিভারি চার্জ:</span>
                      <strong style={{ color: 'white' }}>৳ {deliveryCharge}</strong>
                    </div>
                    <hr style={{ borderTop: '1px solid rgba(255,255,255,0.1)', margin: '15px 0' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.4rem' }}>
                      <strong className="text-gradient-gold">সর্বমোট:</strong>
                      <strong className="text-gradient-gold">৳ {totalPrice}</strong>
                    </div>
                  </div>

                  <button type="submit" className="btn-glow" style={{ marginTop: '30px', width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }} disabled={loading}>
                    {loading ? 'অর্ডার হচ্ছে...' : <><ShoppingBag size={22} /> অর্ডার কনফার্ম করুন</>}
                  </button>
                  
                  {/* Security Seals */}
                  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '20px', marginTop: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      <Lock size={16} color="#10b981" /> 100% Secure
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      <ShieldCheck size={16} color="#fbbf24" /> Privacy Protected
                    </div>
                  </div>
                </form>
            </div>
          </div>
        </div>
      </section>
      {/* Testimonials Section */}
      <section className="container" style={{ padding: '40px 0 80px' }}>
        <div style={{ textAlign: 'center', marginBottom: '50px' }}>
          <h2 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '15px' }}>গ্রাহকদের মতামত</h2>
          <p style={{ color: 'var(--text-muted)' }}>আমাদের আমসত্ত্ব খেয়ে তারা যা বলেছেন</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px' }}>
          <div className="glass-card-premium" style={{ padding: '30px', position: 'relative' }}>
            <Quote size={40} color="rgba(217,119,6,0.2)" style={{ position: 'absolute', top: '20px', right: '20px' }} />
            <div style={{ display: 'flex', gap: '5px', marginBottom: '15px' }}>
              <Star size={18} fill="#fbbf24" color="#fbbf24" /><Star size={18} fill="#fbbf24" color="#fbbf24" /><Star size={18} fill="#fbbf24" color="#fbbf24" /><Star size={18} fill="#fbbf24" color="#fbbf24" /><Star size={18} fill="#fbbf24" color="#fbbf24" />
            </div>
            <p style={{ color: 'var(--text-muted)', lineHeight: '1.6', marginBottom: '20px', fontStyle: 'italic', fontSize: '1.05rem' }}>"এত দারুণ স্বাদ হবে ভাবতেই পারিনি! একদম খাঁটি আমের স্বাদ পেয়েছি। প্যাকেজিং ও অনেক সুন্দর ছিল।"</p>
            <h4 style={{ color: 'white', fontSize: '1.2rem' }}>- রাফসান জামান</h4>
          </div>
          <div className="glass-card-premium" style={{ padding: '30px', position: 'relative' }}>
            <Quote size={40} color="rgba(217,119,6,0.2)" style={{ position: 'absolute', top: '20px', right: '20px' }} />
            <div style={{ display: 'flex', gap: '5px', marginBottom: '15px' }}>
              <Star size={18} fill="#fbbf24" color="#fbbf24" /><Star size={18} fill="#fbbf24" color="#fbbf24" /><Star size={18} fill="#fbbf24" color="#fbbf24" /><Star size={18} fill="#fbbf24" color="#fbbf24" /><Star size={18} fill="#fbbf24" color="#fbbf24" />
            </div>
            <p style={{ color: 'var(--text-muted)', lineHeight: '1.6', marginBottom: '20px', fontStyle: 'italic', fontSize: '1.05rem' }}>"বাচ্চারা খুব পছন্দ করেছে। বাজারে তো সব ভেজাল থাকে, কিন্তু আপনাদেরটা খেয়ে মনে হলো সত্যিই অর্গানিক।"</p>
            <h4 style={{ color: 'white', fontSize: '1.2rem' }}>- তানিয়া আক্তার</h4>
          </div>
          <div className="glass-card-premium" style={{ padding: '30px', position: 'relative' }}>
            <Quote size={40} color="rgba(217,119,6,0.2)" style={{ position: 'absolute', top: '20px', right: '20px' }} />
            <div style={{ display: 'flex', gap: '5px', marginBottom: '15px' }}>
              <Star size={18} fill="#fbbf24" color="#fbbf24" /><Star size={18} fill="#fbbf24" color="#fbbf24" /><Star size={18} fill="#fbbf24" color="#fbbf24" /><Star size={18} fill="#fbbf24" color="#fbbf24" /><Star size={18} fill="#fbbf24" color="#fbbf24" />
            </div>
            <p style={{ color: 'var(--text-muted)', lineHeight: '1.6', marginBottom: '20px', fontStyle: 'italic', fontSize: '1.05rem' }}>"রাজশাহীর আসল আমসত্ত্বের স্বাদ মিস করছিলাম। আপনাদেরটা খেয়ে সেই পুরনো দিনের কথা মনে পড়ে গেল।"</p>
            <h4 style={{ color: 'white', fontSize: '1.2rem' }}>- শফিকুল ইসলাম</h4>
          </div>
        </div>
      </section>

      
      <footer style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)', borderTop: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.2)' }}>
        <p style={{ fontSize: '1.1rem' }}>&copy; {new Date().getFullYear()} <span className="text-gradient-gold">Premium ShopBD</span>. All rights reserved.</p>
      </footer>

      {/* Premium UI Additions */}
      
      {/* 1. Live Sale Toast */}
      <div className={`live-toast ${showToast ? 'show' : ''}`}>
        <img src="/images/amsotto-1.jpg" alt="Amsotto" className="toast-img" onError={(e) => { e.target.src = 'https://via.placeholder.com/40/064e3b/ffffff?text=Sale'; }} />
        <div className="toast-content">
          <p><strong>{toastData.name}</strong> ১ কেজি আমসত্ত্ব অর্ডার করেছেন!</p>
          <div className="toast-time">{toastData.time}</div>
        </div>
      </div>

    </main>
  );
}
