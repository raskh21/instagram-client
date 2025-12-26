// مسیر: client/src/InstagramClient.jsx

import React, { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Users, Heart, MessageCircle, Eye, Activity, AlertCircle, CheckCircle, RefreshCw, Send, Wifi, WifiOff, Sparkles, Zap, Award, Target } from 'lucide-react';

const InstagramClient = () => {
  const API_URL = 'http://localhost:3001/api';
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [clientId, setClientId] = useState('');
  const [isRegistered, setIsRegistered] = useState(false);
  const [instagramId, setInstagramId] = useState('');
  const [businessKey, setBusinessKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [reportData, setReportData] = useState(null);
  const [error, setError] = useState('');
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    checkConnection();
    const interval = setInterval(checkConnection, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const savedClientId = localStorage.getItem('instagram_client_id');
    if (savedClientId) {
      setClientId(savedClientId);
      setIsRegistered(true);
      fetchReport(savedClientId);
    }
  }, []);

  const checkConnection = async () => {
    try {
      const response = await fetch(`${API_URL.replace('/api', '')}/health`);
      const data = await response.json();
      setIsConnected(data.status === 'ok');
    } catch (error) {
      setIsConnected(false);
    }
  };

  const registerClient = async () => {
    if (!instagramId.trim()) {
      setError('لطفاً آیدی اینستاگرام را وارد کنید');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          instagramId: instagramId.replace('@', ''),
          businessKey: businessKey || null
        })
      });

      const data = await response.json();

      if (data.success) {
        setClientId(data.clientId);
        setIsRegistered(true);
        localStorage.setItem('instagram_client_id', data.clientId);
        
        alert(`✅ ثبت‌نام موفق!\n\nشناسه یکتای شما:\n${data.clientId}\n\nاین کد را در پنل مدیریت وارد کنید.\n\nگزارش اولیه در حال تولید است...`);
        
        setTimeout(() => {
          fetchReport(data.clientId);
        }, 3000);
      } else {
        setError(data.error || 'خطا در ثبت‌نام');
      }
    } catch (error) {
      console.error('خطا در ثبت‌نام:', error);
      setError('خطا در اتصال به سرور. لطفاً مطمئن شوید سرور در حال اجرا است.');
    }

    setLoading(false);
  };

  const fetchReport = async (cId) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/report/${cId || clientId}`);
      const data = await response.json();

      if (data.success) {
        setReportData(transformReportData(data.report.data));
        setLastUpdate(new Date(data.report.generatedAt));
      } else {
        setError(data.error || 'گزارشی یافت نشد');
      }
    } catch (error) {
      console.error('خطا در دریافت گزارش:', error);
      setError('خطا در دریافت گزارش');
    }
    setLoading(false);
  };

  const transformReportData = (data) => {
    return {
      summary: {
        followers: data.summary.followers,
        followersGrowth: 8.5,
        engagement: data.summary.engagement,
        engagementChange: 1.3,
        avgLikes: data.summary.avgLikes,
        avgComments: data.summary.avgComments,
        postsCount: data.summary.posts,
        bestPostTime: data.bestPostingTimes.bestHour,
        audienceActivity: `بیشترین فعالیت در ${data.bestPostingTimes.bestDay}`
      },
      weeklyGrowth: data.growth,
      contentPerformance: [
        { type: 'عکس', count: data.recentPosts.filter(p => p.type === 'image').length, engagement: 4.5 },
        { type: 'ویدیو', count: data.recentPosts.filter(p => p.type === 'video').length, engagement: 6.2 },
        { type: 'کاروسل', count: data.recentPosts.filter(p => p.type === 'carousel').length, engagement: 5.1 },
        { type: 'ریلز', count: data.recentPosts.filter(p => p.type === 'reel').length, engagement: 8.7 }
      ],
      audienceDemographics: data.audienceDemographics.age.map(a => ({
        age: a.range,
        percent: a.percent
      })),
      recommendations: data.recommendations
    };
  };

  const refreshReport = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/refresh/${clientId}`, {
        method: 'POST'
      });
      const data = await response.json();

      if (data.success) {
        alert('گزارش جدید در حال تولید است. لطفاً چند لحظه صبر کنید...');
        setTimeout(() => {
          fetchReport(clientId);
        }, 3000);
      }
    } catch (error) {
      console.error('خطا در تولید گزارش:', error);
      alert('خطا در تولید گزارش');
    }
    setLoading(false);
  };

  const COLORS = ['#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return 'bg-gradient-to-r from-red-100 to-pink-100 text-red-700 border-red-300';
      case 'medium': return 'bg-gradient-to-r from-yellow-100 to-orange-100 text-yellow-700 border-yellow-300';
      case 'low': return 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 border-green-300';
      default: return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const getPriorityLabel = (priority) => {
    switch(priority) {
      case 'high': return 'اولویت بالا';
      case 'medium': return 'اولویت متوسط';
      case 'low': return 'اولویت پایین';
      default: return '';
    }
  };

  // صفحه ثبت‌نام
  if (!isRegistered) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 p-4 relative overflow-hidden" dir="rtl">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute w-96 h-96 bg-white/10 rounded-full blur-3xl -top-48 -right-48 animate-pulse"></div>
          <div className="absolute w-96 h-96 bg-pink-300/20 rounded-full blur-3xl -bottom-48 -left-48 animate-pulse" style={{animationDelay: '1s'}}></div>
          <div className="absolute w-64 h-64 bg-purple-300/20 rounded-full blur-3xl top-1/2 left-1/2 animate-pulse" style={{animationDelay: '2s'}}></div>
        </div>

        <div className="max-w-md mx-auto mt-20 relative z-10">
          {/* Connection Status */}
          <div className={`mb-4 p-3 rounded-xl backdrop-blur-lg flex items-center gap-2 shadow-lg border ${
            isConnected 
              ? 'bg-green-500/20 text-white border-green-400/30' 
              : 'bg-red-500/20 text-white border-red-400/30'
          }`}>
            {isConnected ? <Wifi className="w-5 h-5" /> : <WifiOff className="w-5 h-5" />}
            <span className="text-sm font-medium">
              {isConnected ? 'متصل به سرور' : 'عدم اتصال به سرور'}
            </span>
          </div>

          <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20">
            <div className="text-center mb-8">
              <div className="w-24 h-24 bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg animate-pulse">
                <Sparkles className="w-12 h-12 text-white" />
              </div>
              <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-pink-500 to-orange-400 mb-1">
                تحلیلگر اینستاگرام
              </h1>
              <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                Rasekh&Ai
              </h2>
              <p className="text-gray-600 font-medium mt-2">
                مشاور هوشمند برای رشد صفحه شما 🚀
              </p>
            </div>

            {error && (
              <div className="mb-4 p-4 bg-gradient-to-r from-red-50 to-pink-50 border-2 border-red-200 rounded-xl text-red-700 text-sm font-medium shadow-sm">
                ⚠️ {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  آیدی اینستاگرام (بدون @) 📸
                </label>
                <input
                  type="text"
                  value={instagramId}
                  onChange={(e) => setInstagramId(e.target.value)}
                  placeholder="username"
                  className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:ring-4 focus:ring-purple-300 focus:border-purple-500 transition-all font-medium"
                  disabled={loading || !isConnected}
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  کلید API بیزینس (اختیاری) 🔑
                </label>
                <input
                  type="text"
                  value={businessKey}
                  onChange={(e) => setBusinessKey(e.target.value)}
                  placeholder="اگر ندارید خالی بگذارید"
                  className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:ring-4 focus:ring-purple-300 focus:border-purple-500 transition-all"
                  disabled={loading || !isConnected}
                />
                <p className="mt-2 text-xs text-gray-500 bg-blue-50 p-2 rounded-lg">
                  💡 برای حساب‌های بدون API، از اسکرپینگ پیشرفته استفاده می‌شود
                </p>
              </div>

              <button
                onClick={registerClient}
                disabled={loading || !isConnected}
                className="w-full bg-gradient-to-r from-purple-600 via-pink-500 to-orange-400 text-white py-4 rounded-xl font-bold text-lg hover:shadow-2xl hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-6 h-6 animate-spin" />
                    در حال ثبت‌نام...
                  </>
                ) : !isConnected ? (
                  <>
                    <WifiOff className="w-6 h-6" />
                    عدم اتصال به سرور
                  </>
                ) : (
                  <>
                    <Send className="w-6 h-6" />
                    شروع تحلیل
                  </>
                )}
              </button>
            </div>

            <div className="mt-6 p-5 bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl border-2 border-blue-100">
              <h3 className="font-bold text-blue-900 mb-3 text-base flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-500" />
                قابلیت‌ها:
              </h3>
              <ul className="text-sm text-blue-800 space-y-2">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  تحلیل کامل پروفایل و محتوا
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  گزارش‌های دوره‌ای (هر 3 و 30 روز)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  مشاوره و پیشنهادات عملی
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  رصد رشد و تعامل
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  تحلیل مخاطبان
                </li>
              </ul>
            </div>

            {!isConnected && (
              <div className="mt-4 p-4 bg-gradient-to-r from-orange-50 to-red-50 border-2 border-orange-200 rounded-xl">
                <p className="text-sm text-orange-800 font-medium">
                  <strong>⚠️ توجه:</strong> لطفاً مطمئن شوید سرور در حال اجرا است.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // داشبورد اصلی
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 via-pink-500 to-orange-400 text-white p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="max-w-7xl mx-auto flex justify-between items-center relative z-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-lg rounded-full flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-3xl font-black">Rasekh&Ai</h1>
                <p className="text-purple-100 text-sm font-medium">@{instagramId}</p>
              </div>
            </div>
          </div>
          <div className="text-left bg-white/10 backdrop-blur-lg rounded-2xl p-4 border border-white/20">
            <div className="flex items-center gap-2 mb-2">
              {isConnected ? (
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-xs font-medium">آنلاین</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                  <span className="text-xs font-medium">آفلاین</span>
                </div>
              )}
            </div>
            <div className="text-xs text-purple-100">شناسه کلاینت</div>
            <div className="font-mono font-bold text-sm">{clientId}</div>
            {lastUpdate && (
              <div className="text-xs text-purple-200 mt-2">
                🕐 {lastUpdate.toLocaleTimeString('fa-IR')}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white shadow-lg border-b-2 border-purple-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-2 overflow-x-auto">
            {[
              { id: 'dashboard', label: 'داشبورد', icon: Activity, color: 'purple' },
              { id: 'analytics', label: 'تحلیل‌ها', icon: TrendingUp, color: 'pink' },
              { id: 'recommendations', label: 'پیشنهادات', icon: Award, color: 'orange' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-4 border-b-4 transition-all font-bold ${
                  activeTab === tab.id
                    ? `border-${tab.color}-600 text-${tab.color}-600 bg-${tab.color}-50`
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-6">
        {loading && !reportData ? (
          <div className="flex flex-col justify-center items-center py-20">
            <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-6 animate-pulse shadow-2xl">
              <RefreshCw className="w-12 h-12 text-white animate-spin" />
            </div>
            <p className="text-gray-600 font-bold text-lg">در حال دریافت گزارش...</p>
          </div>
        ) : !reportData ? (
          <div className="bg-gradient-to-br from-orange-50 to-pink-50 rounded-3xl shadow-xl p-10 text-center border-2 border-orange-200">
            <div className="w-20 h-20 bg-gradient-to-br from-orange-400 to-pink-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <AlertCircle className="w-10 h-10 text-white" />
            </div>
            <h3 className="text-2xl font-black text-gray-800 mb-3">گزارش در حال تولید است</h3>
            <p className="text-gray-600 mb-6 font-medium">
              گزارش اولیه شما در حال تهیه است. لطفاً چند لحظه صبر کنید...
            </p>
            <button
              onClick={() => fetchReport(clientId)}
              className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-3 rounded-xl hover:shadow-2xl transition-all font-bold"
            >
              بررسی مجدد
            </button>
          </div>
        ) : (
          <>
            {/* Dashboard Tab */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all hover:scale-105">
                    <div className="flex items-center justify-between mb-3">
                      <Users className="w-10 h-10 opacity-80" />
                      <span className="bg-green-400 text-green-900 px-3 py-1 rounded-full text-xs font-bold">
                        +{reportData.summary.followersGrowth}%
                      </span>
                    </div>
                    <div className="text-3xl font-black mb-1">
                      {reportData.summary.followers.toLocaleString('fa-IR')}
                    </div>
                    <div className="text-xs text-purple-200 font-medium">دنبال‌کننده</div>
                  </div>

                  <div className="bg-gradient-to-br from-pink-500 to-pink-600 text-white p-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all hover:scale-105">
                    <div className="flex items-center justify-between mb-3">
                      <Heart className="w-10 h-10 opacity-80" />
                      <span className="bg-green-400 text-green-900 px-3 py-1 rounded-full text-xs font-bold">
                        +{reportData.summary.engagementChange}%
                      </span>
                    </div>
                    <div className="text-3xl font-black mb-1">
                      {reportData.summary.engagement}%
                    </div>
                    <div className="text-xs text-pink-200 font-medium">نرخ تعامل</div>
                  </div>

                  <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all hover:scale-105">
                    <div className="flex items-center justify-between mb-3">
                      <Eye className="w-10 h-10 opacity-80" />
                    </div>
                    <div className="text-3xl font-black mb-1">
                      {reportData.summary.avgLikes.toLocaleString('fa-IR')}
                    </div>
                    <div className="text-xs text-blue-200 font-medium">میانگین لایک</div>
                  </div>

                  <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all hover:scale-105">
                    <div className="flex items-center justify-between mb-3">
                      <MessageCircle className="w-10 h-10 opacity-80" />
                    </div>
                    <div className="text-3xl font-black mb-1">
                      {reportData.summary.avgComments.toLocaleString('fa-IR')}
                    </div>
                    <div className="text-xs text-orange-200 font-medium">میانگین کامنت</div>
                  </div>
                </div>

                {/* Weekly Growth Chart */}
                <div className="bg-white p-8 rounded-3xl shadow-xl border-2 border-purple-100">
                  <h3 className="text-2xl font-black text-gray-800 mb-6 flex items-center gap-2">
                    <TrendingUp className="w-6 h-6 text-purple-600" />
                    رشد هفتگی
                  </h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={reportData.weeklyGrowth}>
                      <defs>
                        <linearGradient id="colorFollowers" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorLikes" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ec4899" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#ec4899" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="day" stroke="#6b7280" />
                      <YAxis stroke="#6b7280" />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="followers" stroke="#8b5cf6" name="دنبال‌کننده" strokeWidth={3} fill="url(#colorFollowers)" />
                      <Line type="monotone" dataKey="likes" stroke="#ec4899" name="لایک" strokeWidth={3} fill="url(#colorLikes)" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                {/* Quick Info */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 text-white p-8 rounded-3xl shadow-xl">
                    <div className="flex items-center gap-3 mb-4">
                      <Target className="w-8 h-8" />
                      <h4 className="font-black text-xl">بهترین زمان انتشار</h4>
                    </div>
                    <p className="text-5xl font-black mb-3">{reportData.summary.bestPostTime}</p>
                    <p className="text-sm text-purple-100 font-medium">{reportData.summary.audienceActivity}</p>
                  </div>

                  <div className="bg-gradient-to-br from-blue-500 via-cyan-500 to-teal-400 text-white p-8 rounded-3xl shadow-xl">
                    <div className="flex items-center gap-3 mb-4">
                      <Activity className="w-8 h-8" />
                      <h4 className="font-black text-xl">تعداد پست‌ها</h4>
                    </div>
                    <p className="text-5xl font-black mb-3">{reportData.summary.postsCount}</p>
                    <p className="text-sm text-blue-100 font-medium">پست منتشر شده</p>
                  </div>
                </div>
              </div>
            )}

            {/* Analytics Tab */}
            {activeTab === 'analytics' && (
              <div className="space-y-6">
                <div className="bg-white p-8 rounded-3xl shadow-xl border-2 border-pink-100">
                  <h3 className="text-2xl font-black text-gray-800 mb-6 flex items-center gap-2">
                    <Activity className="w-6 h-6 text-pink-600" />
                    عملکرد انواع محتوا
                  </h3>
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={reportData.contentPerformance}>
                      <defs>
                        <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.9}/>
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.6}/>
                        </linearGradient>
                        <linearGradient id="colorEngagement" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ec4899" stopOpacity={0.9}/>
                          <stop offset="95%" stopColor="#ec4899" stopOpacity={0.6}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="type" stroke="#6b7280" />
                      <YAxis stroke="#6b7280" />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="count" fill="url(#colorCount)" name="تعداد" radius={[10, 10, 0, 0]} />
                      <Bar dataKey="engagement" fill="url(#colorEngagement)" name="نرخ تعامل %" radius={[10, 10, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-white p-8 rounded-3xl shadow-xl border-2 border-purple-100">
                  <h3 className="text-2xl font-black text-gray-800 mb-6 flex items-center gap-2">
                    <Users className="w-6 h-6 text-purple-600" />
                    ترکیب سنی مخاطبان
                  </h3>
                  <div className="flex justify-center">
                    <ResponsiveContainer width="100%" height={350}>
                      <PieChart>
                        <Pie
                          data={reportData.audienceDemographics}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={entry => `${entry.age}: ${entry.percent}%`}
                          outerRadius={120}
                          fill="#8884d8"
                          dataKey="percent"
                        >
                          {reportData.audienceDemographics.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}

            {/* Recommendations Tab */}
            {activeTab === 'recommendations' && (
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-purple-600 via-pink-500 to-orange-400 text-white p-8 rounded-3xl shadow-2xl relative overflow-hidden">
                  <div className="absolute inset-0 bg-black/10"></div>
                  <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-3">
                      <Award className="w-8 h-8" />
                      <h2 className="text-3xl font-black">پیشنهادات بهبود</h2>
                    </div>
                    <p className="text-purple-100 font-medium">راهکارهای عملی برای رشد صفحه شما 🚀</p>
                  </div>
                </div>

                {reportData.recommendations.map((rec, index) => (
                  <div key={index} className={`bg-white p-8 rounded-3xl shadow-xl border-r-8 hover:shadow-2xl transition-all ${
                    rec.priority === 'high' ? 'border-red-500' :
                    rec.priority === 'medium' ? 'border-yellow-500' : 'border-green-500'
                  }`}>
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-2xl font-black text-gray-800 flex items-center gap-2">
                        <Zap className="w-6 h-6 text-yellow-500" />
                        {rec.title}
                      </h3>
                      <span className={`px-4 py-2 rounded-full text-sm font-black border-2 ${getPriorityColor(rec.priority)}`}>
                        {getPriorityLabel(rec.priority)}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-6 text-lg font-medium">{rec.description}</p>
                    {rec.actionItems && rec.actionItems.length > 0 && (
                      <div className="bg-gradient-to-br from-gray-50 to-purple-50 rounded-2xl p-6 border-2 border-purple-100">
                        <h4 className="text-base font-black text-gray-700 mb-4 flex items-center gap-2">
                          <CheckCircle className="w-5 h-5 text-green-500" />
                          اقدامات پیشنهادی:
                        </h4>
                        <ul className="space-y-3">
                          {rec.actionItems.map((item, i) => (
                            <li key={i} className="text-base text-gray-700 flex items-start gap-3 font-medium">
                              <span className="text-purple-600 mt-1 text-xl">✦</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Refresh Button */}
        {reportData && (
          <div className="mt-8 flex justify-center">
            <button
              onClick={refreshReport}
              disabled={loading || !isConnected}
              className="bg-gradient-to-r from-purple-600 via-pink-500 to-orange-400 text-white px-10 py-4 rounded-2xl font-black text-lg hover:shadow-2xl hover:scale-105 transition-all disabled:opacity-50 flex items-center gap-3 shadow-xl"
            >
              <RefreshCw className={`w-6 h-6 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'در حال بروزرسانی...' : 'دریافت گزارش جدید'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default InstagramClient;