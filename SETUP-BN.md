# Gadget WIN ওয়েবসাইট সেটআপ গাইড

এই ফোল্ডারে আপনার শপের সব ফাইল আছে। সেটআপে ৩টা ধাপ: **(ক) Firebase ঠিক করা, (খ) ফাইলে তথ্য বসানো, (গ) ওয়েবে আপলোড করা**। সময় লাগবে প্রায় ৩০-৪৫ মিনিট। সব ফ্রি।

## ক) Firebase (প্রোডাক্ট, অর্ডার ও লগইনের ডেটাবেস)

1. console.firebase.google.com এ আপনার জিমেইল দিয়ে ঢুকুন → **Create a project** → নাম দিন (যেমন gadgetwin) → Google Analytics বন্ধ রাখুন → Create।
2. বাঁ পাশে **Build → Firestore Database → Create database** → লোকেশন **asia-south1 (Mumbai)** বা কাছেরটা → **Production mode** → Create।
3. **Build → Authentication → Get started → Email/Password** চালু করুন → Save।
4. Authentication → **Users** ট্যাব → **Add user** → আপনার ইমেইল ও একটা শক্ত পাসওয়ার্ড দিন। তৈরি হলে লিস্টে **User UID** নামে লম্বা একটা কোড দেখবেন, সেটা কপি করে রাখুন (এটাই আপনার অ্যাডমিন আইডি)।
5. (নিরাপত্তার জন্য) Authentication → **Settings → User actions** এ "Enable create (sign-up)" বন্ধ করে দিন, যাতে অন্য কেউ অ্যাকাউন্ট খুলতে না পারে।
6. Project Overview (ঘরের আইকন) → ওপরে **Web (</>)** আইকন → অ্যাপের নাম দিন → Register app। তখন একটা `firebaseConfig` কোড দেখাবে (apiKey, authDomain, projectId, appId)। এটা খোলা রাখুন।

## খ) ফাইলে তথ্য বসানো

1. **firebase-config.js** ফাইল খুলে PASTE... লেখাগুলোর জায়গায় বসান:
   - `adminUid` → ধাপ ক-৪ এর User UID
   - `apiKey`, `authDomain`, `projectId`, `appId` → ধাপ ক-৬ থেকে
2. **firestore.rules** ফাইলটি খুলে `PASTE_YOUR_USER_UID_HERE` এর জায়গায় একই User UID বসান। তারপর পুরো লেখা কপি করে Firebase → **Firestore Database → Rules** ট্যাবে আগেরটা মুছে পেস্ট করুন → **Publish**।
   এই রুলসের কারণে শুধু আপনি প্রোডাক্ট বদলাতে পারবেন। কাস্টমার শুধু দেখতে, রিভিউ দিতে ও অর্ডার পাঠাতে পারবে।

## গ) ওয়েবে আপলোড (কাস্টমারের লিংক পাওয়া)

**কম্পিউটার থাকলে (সবচেয়ে সহজ):** app.netlify.com/drop এ যান, অ্যাকাউন্ট খুলুন, পুরো ফোল্ডারটা (বা ZIP) টেনে ছেড়ে দিন। কয়েক সেকেন্ডে `xxxx.netlify.app` লিংক পাবেন। Site settings থেকে নাম বদলে নিজের পছন্দের নাম দিতে পারবেন।

**শুধু ফোন থাকলে:** github.com এ অ্যাকাউন্ট খুলে নতুন রিপোজিটরি বানান → **Add file → Upload files** দিয়ে সব ফাইল ও ছবিগুলো দিন → Settings → **Pages** → Branch: main → Save। কিছুক্ষণ পর `আপনার-নাম.github.io/রিপো-নাম` লিংক পাবেন।

আপলোডের পর Firebase → Authentication → Settings → **Authorized domains** এ আপনার ওয়েবসাইটের ডোমেইন (যেমন xxxx.netlify.app) যোগ করুন, না করলে লগইন "unauthorized domain" বলে আটকাতে পারে।

## ব্যবহার

- ওয়েবসাইট খুলে **মেনু → ওনার লগইন** দিয়ে ঢুকুন। তারপর **অ্যাডমিন** দিয়ে প্রোডাক্ট, ক্যাটাগরি, ব্যানার, bKash/Nagad নম্বর, লোগো ও অর্ডার সামলান।
- কোনো ক্যাটাগরিতে ঢুকে "+ প্রোডাক্ট যোগ করুন" চাপলে ওই ক্যাটাগরিতেই প্রোডাক্ট বসবে।
- ফোনে অ্যাপের মতো রাখতে: Chrome-এ সাইট খুলে মেনু (⋮) → **Add to Home screen / Install app**। মেনু পেজেও ইনস্টল বাটন আছে।
- ছবি: প্রতি প্রোডাক্টে সর্বোচ্চ ৪টি। ছবি নিজে থেকে ছোট করে সেভ হয়।
- bKash/Nagad: কাস্টমার আপনার নম্বরে টাকা পাঠিয়ে TrxID দেয়, আপনি অর্ডার পেজে মিলিয়ে কনফার্ম করবেন। এটা অটো গেটওয়ে নয়।

## নিরাপত্তা

- Firebase-এর apiKey ওয়েবসাইটের কোডে সবাই দেখতে পায়, এটা স্বাভাবিক। আসল সুরক্ষা firestore.rules দিয়ে।
- নিজের পাসওয়ার্ড কাউকে দেবেন না, আর কোনো ফাইলে লিখে রাখবেন না।
