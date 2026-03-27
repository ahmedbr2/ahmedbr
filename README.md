# 🛡️ نظام النداء الأمني — Haramain Security Comms

نظام Push-to-Talk فوري للاتصال الصوتي بين أفراد الأمن عبر المتصفح.

---

## 🚀 تشغيل النظام

### المتطلبات
- Node.js 18+
- شبكة داخلية واحدة (LAN) أو اتصال إنترنت

### خطوات التشغيل

```bash
# 1. ثبّت الحزم
npm install

# 2. شغّل السيرفر
npm start

# السيرفر يعمل على: http://localhost:3000
```

### الوصول من الجوال
1. ابحث عن IP جهازك على الشبكة:
   - Windows: `ipconfig` → IPv4
   - Mac/Linux: `ifconfig` أو `ip addr`
2. افتح المتصفح على الجوال واكتب: `http://192.168.X.X:3000`
3. اقبل إذن الميكروفون
4. أضف للشاشة الرئيسية (PWA)

---

## 🧭 دليل الاستخدام

| الوظيفة | الطريقة |
|---------|---------|
| نداء عام | اضغط "عام" ← اضغط وامسك زر التكلم |
| نداء فردي | اضغط "فردي" ← اختر المستخدم ← اضغط وامسك |
| طوارئ | مشرف فقط ← اضغط "طوارئ" |
| كتم الصوت | زر 🔊 يساراً |
| السجل | زر 📋 يميناً |

---

## 🏗️ البنية التقنية

```
WebRTC (صوت P2P)
    │
Socket.io (إشارات + أحداث)
    │
Node.js + Express (سيرفر)
    │
المتصفح (HTML/CSS/JS — PWA)
```

### STUN Servers المستخدمة
- stun.l.google.com:19302 (مجاني)
- stun1.l.google.com:19302

> للشبكات المقيدة (Strict NAT): أضف TURN server مثل Coturn.

---

## 🔒 ملاحظات أمنية للإنتاج
1. استخدم HTTPS (Let's Encrypt)
2. أضف JWT authentication
3. ثبّت Coturn للـ TURN server
4. فعّل WSS (WebSocket Secure)

---

## 📱 الأجهزة المدعومة
- Chrome / Edge (Android + Desktop) ✅
- Safari (iOS 14.5+) ✅
- Firefox ✅

---

*Haramain Medical City — نظام مخصص، غير مرخص للتوزيع*
