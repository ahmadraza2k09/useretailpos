import type { ShopSettings } from './shop'
const pairs = `
Shopkeeper|دکاندار
SHOP MANAGEMENT|دکان کا انتظام
WORKSPACE|کام کی جگہ
Dashboard|جائزہ
Home|گھر
Khata|کھاتہ
Sales|فروخت
Stock|اسٹاک
Reports|رپورٹس
Settings|ترتیبات
My Shop|میری دکان
Local workspace|مقامی دکان
Stored on this device|اس آلے پر محفوظ
Offline ready|آف لائن تیار
Offline|آف لائن
Local storage|مقامی ذخیرہ
Install app|ایپ نصب کریں
TODAY AT A GLANCE|آج کی ایک جھلک
Good morning|صبح بخیر
Good afternoon|سہ پہر بخیر
Good evening|شام بخیر
Here’s what’s happening in your shop today.|آج آپ کی دکان کی صورتِ حال یہ ہے۔
Today’s sales|آج کی فروخت
Today’s profit|آج کا منافع
Quick actions|فوری کام
The everyday tools for your shop.|آپ کی دکان کے روزمرہ کے اوزار۔
Add Sale|فروخت درج کریں
Add Payment|ادائیگی درج کریں
Add Stock|اسٹاک شامل کریں
Calculator|کیلکولیٹر
Record a sale|فروخت لکھیں
Collect udhaar|ادھار وصول کریں
Update inventory|اسٹاک تازہ کریں
Do quick maths|فوری حساب لگائیں
Daily Closing|روزانہ حساب بند کریں
Review your totals and close the day.|اپنا کل حساب دیکھیں اور دن بند کریں۔
View saved closing|محفوظ حساب دیکھیں
SHOP OVERVIEW|دکان کا جائزہ
Outstanding udhaar|بقایا ادھار
Customers with a balance|بقایا والے گاہک
After inventory costs|اسٹاک کی لاگت نکال کر
Low stock|کم اسٹاک
Items at or below their alert threshold|حد پر یا اس سے کم اسٹاک والے سامان
Recent sales|حالیہ فروخت
Sales recorded today|آج درج کی گئی فروخت
View all sales|تمام فروخت دیکھیں
No sales yet|ابھی کوئی فروخت نہیں
Sales you record will appear here.|درج کردہ فروخت یہاں نظر آئے گی۔
Item|سامان
Qty|تعداد
Unit price|فی اکائی قیمت
Total|کل
Profit|منافع
Track customer credit and payments.|گاہکوں کے ادھار اور ادائیگیاں دیکھیں۔
Add Customer|گاہک شامل کریں
Search by customer name|گاہک کا نام تلاش کریں
No customers yet|ابھی کوئی گاہک نہیں
Add a customer to start their khata.|کھاتہ شروع کرنے کے لیے گاہک شامل کریں۔
No matching customers|کوئی مماثل گاہک نہیں
Receive Payment|ادائیگی وصول کریں
Last transaction|آخری لین دین
No transactions yet|ابھی کوئی لین دین نہیں
Balance due|بقایا رقم
Total credit|کل ادھار
Total paid|کل ادائیگی
Back|واپس
Customer not found|گاہک نہیں ملا
Add Credit|ادھار درج کریں
WhatsApp Share|واٹس ایپ پر شیئر کریں
Delete Customer|گاہک حذف کریں
Transaction history|لین دین کی تفصیل
Credit|ادھار
Payment|ادائیگی
This removes the customer from Khata. Their past transactions and sales remain in reports.|گاہک کھاتے سے حذف ہو جائے گا۔ پچھلا لین دین اور فروخت رپورٹس میں رہیں گے۔
Review and record shop sales.|دکان کی فروخت دیکھیں اور درج کریں۔
Day|دن
Week|ہفتہ
Month|مہینہ
Daily|روزانہ
Weekly|ہفتہ وار
Monthly|ماہانہ
Previous period|پچھلی مدت
Next period|اگلی مدت
Total sales|کل فروخت
Total profit|کل منافع
No sales in this period|اس مدت میں کوئی فروخت نہیں
Try another date or record a sale.|دوسری تاریخ دیکھیں یا فروخت درج کریں۔
Manage the goods on your shelves.|اپنی دکان کے سامان کا انتظام کریں۔
Total items|کل سامان
Inventory value|اسٹاک کی مالیت
Search stock|اسٹاک تلاش کریں
All|سب
No stock yet|ابھی کوئی اسٹاک نہیں
Add an item to start tracking inventory.|اسٹاک کا ریکارڈ رکھنے کے لیے سامان شامل کریں۔
No matching items|کوئی مماثل سامان نہیں
Purchase price|خریداری کی قیمت
Sale price|فروخت کی قیمت
Edit Stock|اسٹاک تبدیل کریں
Delete Item|سامان حذف کریں
This removes the item from inventory. Past sales and stock movements remain saved.|سامان اسٹاک سے حذف ہوگا۔ پچھلی فروخت اور اسٹاک کی نقل و حرکت محفوظ رہے گی۔
Uncategorized|بلا زمرہ
piece|عدد
Stock movements|اسٹاک کی نقل و حرکت
Stock in|آمد
Stock out|اخراج
See how your shop is doing over time.|وقت کے ساتھ دکان کی کارکردگی دیکھیں۔
Export / Share|برآمد / شیئر کریں
Credit given|دیا گیا ادھار
Payments received|وصول شدہ ادائیگیاں
Sales and profit|فروخت اور منافع
No activity in this period|اس مدت میں کوئی سرگرمی نہیں
Sales and transactions will appear when recorded.|فروخت اور لین دین درج ہونے پر یہاں دکھائی دیں گے۔
Download summary|خلاصہ ڈاؤن لوڈ کریں
Share summary|خلاصہ شیئر کریں
Check today’s money before closing the shop.|دکان بند کرنے سے پہلے آج کی رقم چیک کریں۔
Expected cash in hand|متوقع نقد رقم
Cash sales plus payments received. Credit sales are not counted as cash.|نقد فروخت اور وصول شدہ ادائیگیاں۔ ادھار فروخت نقد میں شمار نہیں ہوتی۔
Actual cash counted|گنی ہوئی نقد رقم
Notes|نوٹس
Close Today|آج کا حساب بند کریں
Day closed|دن کا حساب بند ہے
This closing is saved and cannot be edited.|یہ حساب محفوظ ہے اور تبدیل نہیں کیا جا سکتا۔
Save today’s closing? This snapshot cannot be changed later.|آج کا حساب محفوظ کریں؟ اسے بعد میں تبدیل نہیں کیا جا سکتا۔
Cash difference|نقد رقم کا فرق
No notes|کوئی نوٹ نہیں
Manage your shop, preferences, and backups.|دکان، ترجیحات اور بیک اپ سنبھالیں۔
Shop profile|دکان کی معلومات
Shop name|دکان کا نام
Owner name|مالک کا نام
Phone|فون
Save profile|معلومات محفوظ کریں
Preferences|ترجیحات
Language|زبان
English|انگریزی
Urdu|اردو
Theme|تھیم
Auto|خودکار
Light|روشن
Dark|تاریک
Large text|بڑا متن
Sounds|آوازیں
Vibration|وائبریشن
Reminders|یاد دہانیاں
Show an in-app closing reminder after 7 PM.|شام ۷ بجے کے بعد ایپ میں حساب بند کرنے کی یاد دہانی دکھائیں۔
Backup and restore|بیک اپ اور بحالی
Your shop data lives in this browser. Keep a backup before clearing browser data or changing devices.|ڈیٹا اسی براؤزر میں ہے۔ براؤزر کا ڈیٹا صاف کرنے یا آلہ بدلنے سے پہلے بیک اپ رکھیں۔
Export backup|بیک اپ ڈاؤن لوڈ کریں
Restore backup|بیک اپ بحال کریں
Last backup|آخری بیک اپ
Never|کبھی نہیں
Restoring replaces all records and preferences on this device. Export your current data first if you want to keep it.|بحالی اس آلے کے تمام ریکارڈ اور ترجیحات بدل دے گی۔ موجودہ ڈیٹا رکھنے کے لیے پہلے بیک اپ لیں۔
Choose backup file|بیک اپ فائل چنیں
Open the published app in your browser and use Install app or Add to Home Screen in the browser menu.|شائع شدہ ایپ کھولیں اور براؤزر مینو سے ایپ نصب کریں یا ہوم اسکرین پر شامل کریں۔
Install Shopkeeper|دکاندار نصب کریں
Closing reminder|حساب بند کرنے کی یاد دہانی
Name|نام
Quantity|تعداد
Low-stock threshold|کم اسٹاک کی حد
Unit|اکائی
Category|زمرہ
Save item|سامان محفوظ کریں
Use an existing item name to add to its quantity.|تعداد بڑھانے کے لیے موجودہ سامان کا نام لکھیں۔
Select an item|سامان منتخب کریں
Search items by name|نام سے سامان تلاش کریں
Available stock|دستیاب اسٹاک
Unit sale price|فی اکائی فروخت کی قیمت
Unit cost|فی اکائی لاگت
Add to cart|ٹوکری میں شامل کریں
Cart|ٹوکری
Your cart is empty.|آپ کی ٹوکری خالی ہے۔
Remove|ہٹائیں
Expected profit|متوقع منافع
Line total|اس سامان کی کل رقم
Customer|گاہک
No customer|کوئی گاہک نہیں
Select a customer|گاہک منتخب کریں
Cash sale|نقد فروخت
Credit sale|ادھار فروخت
Complete sale|فروخت مکمل کریں
Amount|رقم
Description (optional)|تفصیل (اختیاری)
Save payment|ادائیگی محفوظ کریں
Save credit|ادھار محفوظ کریں
Save customer|گاہک محفوظ کریں
Cancel|منسوخ کریں
Close|بند کریں
Confirm|تصدیق کریں
Delete|حذف کریں
Clear|صاف کریں
Backspace|آخری ہندسہ مٹائیں
Cannot divide by zero.|صفر سے تقسیم نہیں کر سکتے۔
Enter a name.|نام درج کریں۔
Enter an amount greater than zero.|صفر سے زیادہ رقم درج کریں۔
Select a customer.|گاہک منتخب کریں۔
Enter valid non-negative numbers.|درست غیر منفی اعداد درج کریں۔
An item already has this name.|اس نام کا سامان پہلے سے موجود ہے۔
This item no longer exists.|یہ سامان اب موجود نہیں ہے۔
Add at least one item to the cart.|ٹوکری میں کم از کم ایک سامان شامل کریں۔
Enter a valid quantity and price.|درست تعداد اور قیمت درج کریں۔
Not enough stock for this sale.|اس فروخت کے لیے کافی اسٹاک نہیں۔
This day is already closed.|یہ دن پہلے ہی بند ہے۔
Invalid backup file.|بیک اپ فائل درست نہیں ہے۔
Customer saved.|گاہک محفوظ ہو گیا۔
Customer deleted.|گاہک حذف ہو گیا۔
Stock saved.|اسٹاک محفوظ ہو گیا۔
Item deleted.|سامان حذف ہو گیا۔
Sale recorded.|فروخت درج ہو گئی۔
Payment recorded.|ادائیگی درج ہو گئی۔
Credit recorded.|ادھار درج ہو گیا۔
Closing saved.|حساب محفوظ ہو گیا۔
Profile saved.|معلومات محفوظ ہو گئیں۔
Backup downloaded.|بیک اپ ڈاؤن لوڈ ہو گیا۔
Backup restored.|بیک اپ بحال ہو گیا۔
Summary downloaded.|خلاصہ ڈاؤن لوڈ ہو گیا۔
WhatsApp sharing requires internet.|واٹس ایپ پر شیئر کرنے کے لیے انٹرنیٹ چاہیے۔
Could not save data on this device.|اس آلے پر ڈیٹا محفوظ نہیں ہو سکا۔
Saved data could not be read. Export or restore a backup before making changes.|محفوظ ڈیٹا نہیں پڑھا جا سکا۔ تبدیلیوں سے پہلے بیک اپ برآمد یا بحال کریں۔
Download original data|اصل ڈیٹا ڈاؤن لوڈ کریں
Page not found|صفحہ نہیں ملا
Go to dashboard|جائزے پر جائیں
`
const ur = new Map(pairs.trim().split('\n').map(line => line.split('|') as [string, string]))
export type Translate = (key: string) => string
export const translator = (lang: ShopSettings['language']): Translate => key => lang === 'ur' ? ur.get(key) ?? key : key
