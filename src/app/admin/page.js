'use client';

import { useState, useEffect } from 'react';
import { ShoppingCart, Package, Settings, LogOut, LayoutDashboard, Clock, CheckCircle, Truck, XCircle, Phone, MapPin, TrendingUp, Calendar, DollarSign, Search, Trash2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  
  const [activeTab, setActiveTab] = useState('orders'); // 'orders', 'products', 'settings'
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fbPixelId, setFbPixelId] = useState('');
  const [fbTestEventCode, setFbTestEventCode] = useState('');
  const [gtmId, setGtmId] = useState('');
  const [showSaveToast, setShowSaveToast] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === 'admin123') { 
      setIsAuthenticated(true);
      fetchData();
    } else {
      alert('ভুল পাসওয়ার্ড!');
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const resOrders = await fetch('/api/orders');
      const jsonOrders = await resOrders.json();
      if (jsonOrders.success) setOrders(jsonOrders.data);

      const resProducts = await fetch('/api/products');
      const jsonProducts = await resProducts.json();
      if (jsonProducts.success) setProducts(jsonProducts.data);

      const resSettings = await fetch('/api/settings');
      const jsonSettings = await resSettings.json();
      if (jsonSettings.success && Array.isArray(jsonSettings.data)) {
        const pixelSetting = jsonSettings.data.find(s => s.key === 'fb_pixel_id');
        const testEventSetting = jsonSettings.data.find(s => s.key === 'fb_test_event_code');
        const gtmSetting = jsonSettings.data.find(s => s.key === 'gtm_id');
        if (pixelSetting) setFbPixelId(pixelSetting.value);
        if (testEventSetting) setFbTestEventCode(testEventSetting.value);
        if (gtmSetting) setGtmId(gtmSetting.value);
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: orderId, status: newStatus })
      });
      if (res.ok) fetchData();
    } catch (err) {
      alert('Error updating status');
    }
  };

  const deleteOrder = async (orderId) => {
    if (!confirm('আপনি কি নিশ্চিত যে আপনি এই অর্ডারটি মুছে ফেলতে চান? এটি আর ফিরিয়ে আনা সম্ভব নয়।')) return;
    try {
      const res = await fetch(`/api/orders?id=${orderId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        fetchData();
      } else {
        alert('অর্ডারটি মুছতে সমস্যা হয়েছে');
      }
    } catch (err) {
      alert('অর্ডারটি মুছতে সমস্যা হয়েছে');
    }
  };

  const handleSaveSetting = async (e) => {
    e.preventDefault();
    try {
      await Promise.all([
        fetch('/api/settings', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: 'fb_pixel_id', value: fbPixelId })
        }),
        fetch('/api/settings', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: 'fb_test_event_code', value: fbTestEventCode })
        }),
        fetch('/api/settings', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: 'gtm_id', value: gtmId })
        })
      ]);
      alert('Settings saved successfully!');
    } catch (err) {
      alert('Error saving settings');
    }
  };

  const uploadImageToImgBB = async (file) => {
    if (!file) return null;
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`, {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        return data.data.url;
      }
      return null;
    } catch (error) {
      console.error("Image upload failed:", error);
      return null;
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const imageFile = formData.get('image');
    
    let imageUrl = '';
    if (imageFile && imageFile.size > 0) {
      setLoading(true);
      imageUrl = await uploadImageToImgBB(imageFile);
      setLoading(false);
    }
    
    try {
      await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.get('name'),
          weight: formData.get('weight'),
          price: Number(formData.get('price')),
          imageUrl: imageUrl
        })
      });
      e.target.reset();
      fetchData();
    } catch (err) {
      alert('Error adding product');
    }
  };

  const handleUpdateImage = async (id, file) => {
    if (!file) return;
    setLoading(true);
    const imageUrl = await uploadImageToImgBB(file);
    if (imageUrl) {
      try {
        await fetch('/api/products', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id, imageUrl })
        });
        fetchData();
        setShowSaveToast(true);
        setTimeout(() => setShowSaveToast(false), 3000);
      } catch (err) {
        alert('Error updating image');
      }
    } else {
      alert('Failed to upload image to ImgBB');
    }
    setLoading(false);
  };

  const handleUpdatePrice = async (id, newPrice) => {
    try {
      await fetch('/api/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, price: Number(newPrice) })
      });
      fetchData();
      setShowSaveToast(true);
      setTimeout(() => setShowSaveToast(false), 3000);
    } catch (err) {
      alert('Error updating price');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending': return <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: '#fef3c7', color: '#d97706', padding: '4px 10px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 'bold' }}><Clock size={14}/> Pending</span>;
      case 'processing': return <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: '#e0f2fe', color: '#0284c7', padding: '4px 10px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 'bold' }}><Truck size={14}/> Processing</span>;
      case 'completed': return <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: '#dcfce3', color: '#16a34a', padding: '4px 10px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 'bold' }}><CheckCircle size={14}/> Completed</span>;
      case 'canceled': return <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: '#fee2e2', color: '#dc2626', padding: '4px 10px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 'bold' }}><XCircle size={14}/> Canceled</span>;
      default: return <span>{status}</span>;
    }
  };

  const calculateStats = () => {
    let todayCount = 0;
    let monthCount = 0;
    let totalRevenue = 0;
    let pendingCount = 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    orders.forEach(order => {
      const orderDate = new Date(order.createdAt);
      
      if (orderDate >= today && orderDate < tomorrow) todayCount++;
      if (orderDate >= firstDayOfMonth) monthCount++;
      
      if (order.status !== 'canceled') {
        totalRevenue += order.totalPrice;
      }
      
      if (order.status === 'pending') pendingCount++;
    });

    return { todayCount, monthCount, totalRevenue, pendingCount, totalOrders: orders.length };
  };

  const stats = calculateStats();

  const getChartData = () => {
    const data = [];
    const today = new Date();
    today.setHours(0,0,0,0);
    for(let i=6; i>=0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateString = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
      data.push({ name: dateString, revenue: 0, dateObj: d });
    }
    orders.forEach(order => {
      if(order.status === 'canceled') return;
      const orderDate = new Date(order.createdAt);
      orderDate.setHours(0,0,0,0);
      const dataPoint = data.find(d => d.dateObj.getTime() === orderDate.getTime());
      if (dataPoint) dataPoint.revenue += order.totalPrice;
    });
    return data;
  };
  const chartData = getChartData();

  const getPieData = () => {
    let completed = 0, pending = 0, processing = 0, canceled = 0;
    orders.forEach(o => {
      if(o.status === 'completed') completed++;
      if(o.status === 'pending') pending++;
      if(o.status === 'processing') processing++;
      if(o.status === 'canceled') canceled++;
    });
    return [
      { name: 'Completed', value: completed, color: '#16a34a' },
      { name: 'Pending', value: pending, color: '#d97706' },
      { name: 'Processing', value: processing, color: '#0284c7' },
      { name: 'Canceled', value: canceled, color: '#dc2626' },
    ].filter(d => d.value > 0);
  };
  const pieData = getPieData();

  const filteredOrders = orders.filter(order => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = order.customerName.toLowerCase().includes(searchLower) || 
                          order.phoneNumber.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (!isAuthenticated) {
    return (
      <div style={{ display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center', background: '#f3f4f6' }}>
        <form onSubmit={handleLogin} style={{ background: 'white', padding: '40px', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', width: '100%', maxWidth: '400px' }}>
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <LayoutDashboard size={48} color="#064e3b" style={{ margin: '0 auto' }} />
            <h2 style={{ color: '#1f2937', marginTop: '10px' }}>Admin Dashboard</h2>
          </div>
          <div style={{ marginBottom: '20px' }}>
            <input 
              type="password" 
              style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #d1d5db', outline: 'none', color: '#1f2937' }}
              placeholder="Enter Password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
            />
          </div>
          <button type="submit" style={{ width: '100%', padding: '12px', background: '#064e3b', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>Login</button>
        </form>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f1f5f9', color: '#1f2937', fontFamily: 'sans-serif' }}>
      
      {/* Sidebar */}
      <div style={{ width: '260px', background: 'linear-gradient(180deg, #064e3b 0%, #022c22 100%)', borderRight: '1px solid #064e3b', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <LayoutDashboard size={24} color="#a7f3d0" />
          <h2 style={{ fontSize: '1.2rem', color: 'white', margin: 0, fontWeight: '700' }}>ShopBD Admin</h2>
        </div>
        
        <div style={{ padding: '20px 10px', flex: 1 }}>
          <button onClick={() => setActiveTab('orders')} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 15px', background: activeTab === 'orders' ? 'rgba(255,255,255,0.15)' : 'transparent', color: activeTab === 'orders' ? 'white' : '#9ca3af', border: 'none', borderRadius: '8px', cursor: 'pointer', textAlign: 'left', fontWeight: activeTab === 'orders' ? 'bold' : 'normal', marginBottom: '5px', transition: 'all 0.2s' }}>
            <ShoppingCart size={20} /> Orders Management
          </button>
          
          <button onClick={() => setActiveTab('products')} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 15px', background: activeTab === 'products' ? 'rgba(255,255,255,0.15)' : 'transparent', color: activeTab === 'products' ? 'white' : '#9ca3af', border: 'none', borderRadius: '8px', cursor: 'pointer', textAlign: 'left', fontWeight: activeTab === 'products' ? 'bold' : 'normal', marginBottom: '5px', transition: 'all 0.2s' }}>
            <Package size={20} /> Products & Pricing
          </button>
          
          <button onClick={() => setActiveTab('settings')} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 15px', background: activeTab === 'settings' ? 'rgba(255,255,255,0.15)' : 'transparent', color: activeTab === 'settings' ? 'white' : '#9ca3af', border: 'none', borderRadius: '8px', cursor: 'pointer', textAlign: 'left', fontWeight: activeTab === 'settings' ? 'bold' : 'normal', marginBottom: '5px', transition: 'all 0.2s' }}>
            <Settings size={20} /> Settings
          </button>
        </div>

        <div style={{ padding: '20px 10px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <button onClick={() => setIsAuthenticated(false)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 15px', background: 'rgba(220, 38, 38, 0.2)', color: '#fca5a5', border: 'none', borderRadius: '8px', cursor: 'pointer', textAlign: 'left', fontWeight: 'bold', transition: 'all 0.2s' }} onMouseOver={e => e.currentTarget.style.background='rgba(220, 38, 38, 0.4)'} onMouseOut={e => e.currentTarget.style.background='rgba(220, 38, 38, 0.2)'}>
            <LogOut size={20} /> Logout
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, padding: '30px', overflowY: 'auto' }}>
        
        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h1 style={{ fontSize: '1.8rem', color: '#111827', margin: 0 }}>Orders Management</h1>
              <button onClick={fetchData} style={{ padding: '8px 16px', background: 'white', border: '1px solid #d1d5db', borderRadius: '6px', cursor: 'pointer' }}>Refresh</button>
            </div>
            
            {/* Stats Dashboard */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
              <div style={{ background: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%)', padding: '20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '15px', boxShadow: '0 4px 15px rgba(2, 132, 199, 0.15)', border: '1px solid rgba(255,255,255,0.5)' }}>
                <div style={{ background: 'white', padding: '12px', borderRadius: '12px', color: '#0284c7', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                  <ShoppingCart size={24} />
                </div>
                <div>
                  <p style={{ margin: 0, color: '#0369a1', fontSize: '0.9rem', fontWeight: '600' }}>Total Orders</p>
                  <h3 style={{ margin: '5px 0 0', color: '#0c4a6e', fontSize: '1.6rem', fontWeight: '800' }}>{stats.totalOrders}</h3>
                </div>
              </div>
              <div style={{ background: 'linear-gradient(135deg, #dcfce3 0%, #bbf7d0 100%)', padding: '20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '15px', boxShadow: '0 4px 15px rgba(22, 163, 74, 0.15)', border: '1px solid rgba(255,255,255,0.5)' }}>
                <div style={{ background: 'white', padding: '12px', borderRadius: '12px', color: '#16a34a', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                  <TrendingUp size={24} />
                </div>
                <div>
                  <p style={{ margin: 0, color: '#15803d', fontSize: '0.9rem', fontWeight: '600' }}>Today's Orders</p>
                  <h3 style={{ margin: '5px 0 0', color: '#14532d', fontSize: '1.6rem', fontWeight: '800' }}>{stats.todayCount}</h3>
                </div>
              </div>
              <div style={{ background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)', padding: '20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '15px', boxShadow: '0 4px 15px rgba(217, 119, 6, 0.15)', border: '1px solid rgba(255,255,255,0.5)' }}>
                <div style={{ background: 'white', padding: '12px', borderRadius: '12px', color: '#d97706', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                  <Clock size={24} />
                </div>
                <div>
                  <p style={{ margin: 0, color: '#b45309', fontSize: '0.9rem', fontWeight: '600' }}>Pending Orders</p>
                  <h3 style={{ margin: '5px 0 0', color: '#78350f', fontSize: '1.6rem', fontWeight: '800' }}>{stats.pendingCount}</h3>
                </div>
              </div>
              <div style={{ background: 'linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 100%)', padding: '20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '15px', boxShadow: '0 4px 15px rgba(147, 51, 234, 0.15)', border: '1px solid rgba(255,255,255,0.5)' }}>
                <div style={{ background: 'white', padding: '12px', borderRadius: '12px', color: '#9333ea', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                  <Calendar size={24} />
                </div>
                <div>
                  <p style={{ margin: 0, color: '#7e22ce', fontSize: '0.9rem', fontWeight: '600' }}>This Month</p>
                  <h3 style={{ margin: '5px 0 0', color: '#4c1d95', fontSize: '1.6rem', fontWeight: '800' }}>{stats.monthCount}</h3>
                </div>
              </div>
              <div style={{ background: 'linear-gradient(135deg, #ffe4e6 0%, #fecdd3 100%)', padding: '20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '15px', boxShadow: '0 4px 15px rgba(225, 29, 72, 0.15)', border: '1px solid rgba(255,255,255,0.5)' }}>
                <div style={{ background: 'white', padding: '12px', borderRadius: '12px', color: '#e11d48', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                  <DollarSign size={24} />
                </div>
                <div>
                  <p style={{ margin: 0, color: '#be123c', fontSize: '0.9rem', fontWeight: '600' }}>Total Revenue</p>
                  <h3 style={{ margin: '5px 0 0', color: '#881337', fontSize: '1.6rem', fontWeight: '800' }}>৳{stats.totalRevenue}</h3>
                </div>
              </div>
            </div>

            {/* Charts Section */}
            <div style={{ display: 'flex', gap: '20px', marginBottom: '30px', flexWrap: 'wrap' }}>
              <div style={{ flex: '2 1 500px', background: 'white', padding: '25px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
                <h2 style={{ fontSize: '1.2rem', marginTop: 0, marginBottom: '20px', color: '#111827' }}>Revenue (Last 7 Days)</h2>
                <div style={{ height: '300px', width: '100%' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#064e3b" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#064e3b" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                      <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} />
                      <YAxis tickLine={false} axisLine={false} tick={{fill: '#6b7280', fontSize: 12}} dx={-10} tickFormatter={(value) => `৳${value}`} />
                      <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                      <Area type="monotone" dataKey="revenue" stroke="#064e3b" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div style={{ flex: '1 1 300px', background: 'white', padding: '25px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
                <h2 style={{ fontSize: '1.2rem', marginTop: 0, marginBottom: '20px', color: '#111827' }}>Orders by Status</h2>
                <div style={{ height: '300px', width: '100%' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center', marginTop: '10px' }}>
                  {pieData.map(d => (
                    <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.85rem', color: '#4b5563' }}>
                      <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: d.color }}></div>
                      {d.name} ({d.value})
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Filter and Search Bar */}
            <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', flexWrap: 'wrap', background: 'white', padding: '15px', borderRadius: '12px', border: '1px solid #e5e7eb', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ flex: '1 1 300px', position: 'relative' }}>
                <Search size={18} color="#9ca3af" style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)' }} />
                <input 
                  type="text" 
                  placeholder="Search by name or phone..." 
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  style={{ width: '100%', padding: '10px 15px 10px 40px', borderRadius: '8px', border: '1px solid #d1d5db', outline: 'none', fontSize: '0.95rem' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '5px' }}>
                {['all', 'pending', 'processing', 'completed', 'canceled'].map(status => (
                  <button 
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    style={{ 
                      padding: '8px 16px', 
                      borderRadius: '20px', 
                      border: statusFilter === status ? 'none' : '1px solid #d1d5db', 
                      background: statusFilter === status ? 'linear-gradient(135deg, #064e3b 0%, #047857 100%)' : 'white', 
                      color: statusFilter === status ? 'white' : '#4b5563', 
                      boxShadow: statusFilter === status ? '0 4px 10px rgba(6, 78, 59, 0.3)' : 'none',
                      cursor: 'pointer',
                      fontWeight: statusFilter === status ? 'bold' : 'normal',
                      textTransform: 'capitalize',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.2s'
                    }}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
              {loading ? <p style={{ padding: '20px' }}>লোড হচ্ছে...</p> : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                        <th style={{ padding: '16px 20px', color: '#475569', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Date</th>
                        <th style={{ padding: '16px 20px', color: '#475569', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Customer</th>
                        <th style={{ padding: '16px 20px', color: '#475569', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Phone</th>
                        <th style={{ padding: '16px 20px', color: '#475569', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', maxWidth: '250px' }}>Address</th>
                        <th style={{ padding: '16px 20px', color: '#475569', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total</th>
                        <th style={{ padding: '16px 20px', color: '#475569', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</th>
                        <th style={{ padding: '16px 20px', color: '#475569', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map(order => (
                        <tr key={order._id} style={{ borderBottom: '1px solid #e5e7eb', transition: 'background-color 0.2s' }} onMouseOver={e => e.currentTarget.style.backgroundColor = '#f9fafb'} onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                          <td style={{ padding: '16px 20px', color: '#4b5563', fontSize: '0.9rem' }}>
                            {new Date(order.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </td>
                          <td style={{ padding: '16px 20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#e0f2fe', color: '#0369a1', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold', fontSize: '14px', flexShrink: 0 }}>
                                {order.customerName ? order.customerName.charAt(0).toUpperCase() : 'U'}
                              </div>
                              <div style={{ fontWeight: '600', color: '#111827' }}>{order.customerName}</div>
                            </div>
                          </td>
                          <td style={{ padding: '16px 20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#4b5563', fontSize: '0.95rem', fontWeight: '500' }}>
                              <Phone size={14} color="#9ca3af" />
                              {order.phoneNumber}
                            </div>
                          </td>
                          <td style={{ padding: '16px 20px', maxWidth: '280px' }}>
                             <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', color: '#6b7280', fontSize: '0.85rem', lineHeight: '1.5' }}>
                               <MapPin size={16} color="#9ca3af" style={{ marginTop: '2px', flexShrink: 0 }} />
                               <span>{order.address}</span>
                             </div>
                          </td>
                          <td style={{ padding: '16px 20px' }}>
                            <span style={{ fontWeight: '700', color: '#064e3b', fontSize: '1.05rem' }}>৳{order.totalPrice}</span>
                          </td>
                          <td style={{ padding: '16px 20px' }}>
                            {getStatusBadge(order.status)}
                          </td>
                          <td style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <select 
                              style={{ padding: '8px 12px', borderRadius: '20px', border: '1px solid #e5e7eb', outline: 'none', background: '#f9fafb', color: '#4b5563', fontSize: '0.85rem', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s', appearance: 'none', paddingRight: '25px', backgroundImage: 'url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%239ca3af%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px top 50%', backgroundSize: '10px auto' }}
                              value={order.status}
                              onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                              onMouseOver={(e) => e.target.style.borderColor = '#9ca3af'}
                              onMouseOut={(e) => e.target.style.borderColor = '#e5e7eb'}
                            >
                              <option value="pending">Mark Pending</option>
                              <option value="processing">Mark Processing</option>
                              <option value="completed">Mark Completed</option>
                              <option value="canceled">Mark Canceled</option>
                            </select>
                            
                            <button 
                              onClick={() => deleteOrder(order._id)}
                              style={{ background: '#fee2e2', color: '#dc2626', border: 'none', padding: '8px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}
                              onMouseOver={(e) => e.currentTarget.style.background = '#fecaca'}
                              onMouseOut={(e) => e.currentTarget.style.background = '#fee2e2'}
                              title="Delete Order"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {filteredOrders.length === 0 && (
                        <tr><td colSpan="7" style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>কোনো অর্ডার পাওয়া যায়নি।</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Products Tab */}
        {activeTab === 'products' && (
          <div style={{ maxWidth: '800px' }}>
            <h1 style={{ fontSize: '1.8rem', color: '#111827', marginBottom: '20px', marginTop: 0 }}>Products & Pricing</h1>
            
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '25px', marginBottom: '30px' }}>
              <h2 style={{ marginTop: 0, fontSize: '1.2rem', marginBottom: '15px' }}>Add New Product</h2>
              <form onSubmit={handleAddProduct} style={{ display: 'flex', gap: '15px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                <div style={{ flex: '1 1 200px' }}>
                  <label style={{ display: 'block', fontSize: '0.9rem', color: '#4b5563', marginBottom: '5px' }}>Product Name</label>
                  <input type="text" name="name" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #d1d5db' }} placeholder="e.g. Premium Amsotto" required />
                </div>
                <div style={{ flex: '1 1 100px' }}>
                  <label style={{ display: 'block', fontSize: '0.9rem', color: '#4b5563', marginBottom: '5px' }}>Weight</label>
                  <input type="text" name="weight" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #d1d5db' }} placeholder="e.g. 500g" required />
                </div>
                <div style={{ flex: '1 1 100px' }}>
                  <label style={{ display: 'block', fontSize: '0.9rem', color: '#4b5563', marginBottom: '5px' }}>Price (৳)</label>
                  <input type="number" name="price" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #d1d5db' }} placeholder="650" required />
                </div>
                <div style={{ flex: '1 1 200px' }}>
                  <label style={{ display: 'block', fontSize: '0.9rem', color: '#4b5563', marginBottom: '5px' }}>Image (Optional)</label>
                  <input type="file" name="image" accept="image/*" style={{ width: '100%', padding: '7px', borderRadius: '6px', border: '1px solid #d1d5db', background: '#f9fafb' }} />
                </div>
                <button type="submit" disabled={loading} style={{ padding: '10px 20px', background: '#064e3b', color: 'white', border: 'none', borderRadius: '6px', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 'bold' }}>{loading ? 'Adding...' : 'Add'}</button>
              </form>
            </div>

            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                    <th style={{ padding: '15px 20px', color: '#6b7280', fontSize: '0.85rem', textTransform: 'uppercase', width: '80px' }}>Image</th>
                    <th style={{ padding: '15px 20px', color: '#6b7280', fontSize: '0.85rem', textTransform: 'uppercase' }}>Product Details</th>
                    <th style={{ padding: '15px 20px', color: '#6b7280', fontSize: '0.85rem', textTransform: 'uppercase' }}>Live Price (৳)</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p._id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                      <td style={{ padding: '15px 20px' }}>
                        <div style={{ position: 'relative', width: '60px', height: '60px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #e5e7eb' }}>
                          <img src={p.imageUrl || '/images/amsotto-1.jpg'} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          <label style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(0,0,0,0.6)', color: 'white', fontSize: '0.7rem', textAlign: 'center', padding: '2px', cursor: 'pointer' }}>
                            Change
                            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => {
                              if(e.target.files && e.target.files[0]) {
                                handleUpdateImage(p._id, e.target.files[0]);
                              }
                            }} />
                          </label>
                        </div>
                      </td>
                      <td style={{ padding: '15px 20px' }}>
                        <div style={{ fontWeight: 'bold' }}>{p.name}</div>
                        <div style={{ color: '#6b7280', fontSize: '0.9rem' }}>{p.weight}</div>
                      </td>
                      <td style={{ padding: '15px 20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#064e3b' }}>৳</span>
                          <input 
                            type="number" 
                            id={`price-${p._id}`}
                            defaultValue={p.price} 
                            style={{ width: '100px', padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '1rem', fontWeight: 'bold' }}
                          />
                          <button 
                            onClick={() => {
                              const newVal = document.getElementById(`price-${p._id}`).value;
                              if(Number(newVal) !== p.price) {
                                handleUpdatePrice(p._id, newVal);
                              } else {
                                alert('দামে কোনো পরিবর্তন করা হয়নি!');
                              }
                            }}
                            style={{ background: '#064e3b', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 'bold' }}
                          >
                            Save
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div style={{ maxWidth: '600px' }}>
            <h1 style={{ fontSize: '1.8rem', color: '#111827', marginBottom: '20px', marginTop: 0 }}>System Settings</h1>
            
            <div style={{ display: 'grid', gap: '20px' }}>
              <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '25px' }}>
                <h2 style={{ marginTop: 0, fontSize: '1.2rem', marginBottom: '5px' }}>Tracking Configuration</h2>
                <p style={{ color: '#6b7280', fontSize: '0.95rem', marginBottom: '20px' }}>Update your tracking IDs here. Changes will reflect on the live landing page immediately without any redeployment.</p>
                
                <form onSubmit={handleSaveSetting}>
                  <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 'bold', color: '#374151', marginBottom: '8px' }}>Facebook Pixel ID</label>
                    <input 
                      type="text" 
                      value={fbPixelId} 
                      onChange={e => setFbPixelId(e.target.value)} 
                      placeholder="e.g. 123456789012345" 
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '1rem' }}
                    />
                  </div>
                  <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 'bold', color: '#374151', marginBottom: '8px' }}>Test Event Code (FB)</label>
                    <input 
                      type="text" 
                      value={fbTestEventCode} 
                      onChange={e => setFbTestEventCode(e.target.value)} 
                      placeholder="e.g. TEST12345" 
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '1rem' }}
                    />
                  </div>
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 'bold', color: '#374151', marginBottom: '8px' }}>Google Tag Manager ID</label>
                    <input 
                      type="text" 
                      value={gtmId} 
                      onChange={e => setGtmId(e.target.value)} 
                      placeholder="e.g. GTM-XXXXXXX" 
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '1rem' }}
                    />
                  </div>
                  <button type="submit" style={{ padding: '12px 24px', background: '#064e3b', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>Save Settings</button>
                </form>
              </div>
            </div>
          </div>
        )}

      </div>
      
      {/* Success Toast */}
      <div style={{
        position: 'fixed',
        bottom: showSaveToast ? '30px' : '-100px',
        right: '30px',
        background: '#10b981',
        color: 'white',
        padding: '12px 24px',
        borderRadius: '8px',
        boxShadow: '0 10px 25px rgba(16, 185, 129, 0.4)',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        transition: 'bottom 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        zIndex: 9999,
        fontWeight: 'bold'
      }}>
        <CheckCircle size={20} />
        সফলভাবে সেভ হয়েছে!
      </div>
    </div>
  );
}
