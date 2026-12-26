const WA_NUMBER = '919999999999';
// Set to the brand's verified Instagram profile URL to enable the follow link.
const SOCIAL_URL = '';
const FALLBACK_IMG = './jewelry-placeholder.svg';

const categoriesData = [
  { name: 'Solitaire Rings', img: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80', desc: 'Solitaires & Halos' },
  { name: 'Bridal Necklaces', img: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80', desc: 'Polki & Heritage' },
  { name: 'Diamond Earrings', img: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80', desc: 'Drops & Hoops' },
  { name: 'Gold Bangles', img: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=80', desc: '22K Kadas & Cuffs' },
  { name: 'Mangalsutra', img: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80', desc: 'Modern & Classic' },
  { name: "Men's Rings", img: 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?auto=format&fit=crop&w=800&q=80', desc: 'Rose & 22K Bands' },
  { name: 'Pendants', img: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=800&q=80', desc: 'Minimal Chains' },
  { name: 'Silver & Coins', img: 'https://images.unsplash.com/photo-1588444837495-c6cfeb53f32d?auto=format&fit=crop&w=800&q=80', desc: 'Pearl & 925 Silver' }
];

const products = [
  { id: 1, sku: 'FJ-RG-101', name: 'Aurelia Crown Solitaire Ring', category: 'Solitaire Rings', material: '18K Diamond', purity: 'IGI Certified • 18K', price: 84900, mrp: 102000, offer: '25% Off Diamond', weight: '4.8g Gold | 0.65ct VVS1', img: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80', metalCost: 34200, stoneCost: 42500, makingCost: 8200 },
  { id: 2, sku: 'FJ-RG-108', name: 'Emerald Halo Diamond Ring', category: 'Solitaire Rings', material: '18K Diamond', purity: 'IGI Certified • 18K', price: 68500, mrp: 82000, offer: '20% Off Diamond', weight: '4.1g Gold | Emerald & VVS', img: 'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=800&q=80', metalCost: 26500, stoneCost: 36000, makingCost: 6000 },
  { id: 3, sku: 'FJ-MR-115', name: "Sovereign Rose Gold Men's Band", category: "Men's Rings", material: '22K Gold', purity: 'BIS 916 Hallmarked', price: 38900, mrp: 44500, offer: '15% Off Making', weight: '6.2g 22K Rose Gold', img: 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?auto=format&fit=crop&w=800&q=80', metalCost: 34900, stoneCost: 0, makingCost: 4000 },
  { id: 4, sku: 'FJ-NK-204', name: 'Maharani Royal Bridal Necklace', category: 'Bridal Necklaces', material: '22K Gold', purity: 'BIS 916 • 22K', price: 148000, mrp: 172000, offer: '20% Off Making', weight: '24.5g Gold | Handcrafted', img: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80', metalCost: 118000, stoneCost: 16000, makingCost: 14000 },
  { id: 5, sku: 'FJ-MS-219', name: 'Aria Layered Diamond Mangalsutra', category: 'Mangalsutra', material: '18K Diamond', purity: 'BIS 750 • IGI', price: 54500, mrp: 65000, offer: '15% Off Making', weight: '6.8g Gold | 0.40ct Diamond', img: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80', metalCost: 28500, stoneCost: 21200, makingCost: 4800 },
  { id: 6, sku: 'FJ-NK-228', name: 'Nizam Heritage Kundan Necklace', category: 'Bridal Necklaces', material: 'Polki', purity: 'BIS 916 • Certified', price: 245000, mrp: 285000, offer: '20% Off Making', weight: '42.0g Gold | Uncut Kundan', img: 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=800&q=80', metalCost: 168000, stoneCost: 56000, makingCost: 21000 },
  { id: 7, sku: 'FJ-ER-309', name: 'Zoya Drop Diamond Earrings', category: 'Diamond Earrings', material: '18K Diamond', purity: 'IGI Certified • 18K', price: 46800, mrp: 56500, offer: '20% Off Diamond', weight: '6.2g Gold | 0.42ct EF-VVS', img: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80', metalCost: 22800, stoneCost: 19200, makingCost: 4800 },
  { id: 8, sku: 'FJ-ER-314', name: 'Celeste 22K Gold Hoop Earrings', category: 'Diamond Earrings', material: '22K Gold', purity: 'BIS 916 Hallmarked', price: 29400, mrp: 33500, offer: '15% Off Making', weight: '4.2g 22K Gold', img: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=800&q=80', metalCost: 26200, stoneCost: 0, makingCost: 3200 },
  { id: 9, sku: 'FJ-BG-505', name: 'Royal Sculpted Gold Cuff Bangles', category: 'Gold Bangles', material: '22K Gold', purity: 'BIS 916 Hallmarked', price: 84900, mrp: 96000, offer: '15% Off Making', weight: '12.4g 22K Gold', img: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=80', metalCost: 77400, stoneCost: 0, makingCost: 7500 },
  { id: 10, sku: 'FJ-BG-514', name: 'Nova Delicate Gold Bracelet', category: 'Gold Bangles', material: '22K Gold', purity: 'BIS 916 Hallmarked', price: 42800, mrp: 48500, offer: '15% Off Making', weight: '6.1g 22K Gold', img: 'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=800&q=80', metalCost: 38200, stoneCost: 0, makingCost: 4600 },
  { id: 11, sku: 'FJ-PD-708', name: 'Minimalist Solitaire Pendant Chain', category: 'Pendants', material: '18K Diamond', purity: 'IGI Certified • 18K', price: 24900, mrp: 29500, offer: '15% Off Making', weight: '3.2g Gold | 0.22ct Diamond', img: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=800&q=80', metalCost: 13400, stoneCost: 8900, makingCost: 2600 },
  { id: 12, sku: 'FJ-SC-815', name: 'Lumina Pearl & Gold Studs', category: 'Silver & Coins', material: '925 Silver', purity: '925 Silver & Pearl', price: 11900, mrp: 15000, offer: '20% Off Launch', weight: '4.5g | Freshwater Pearl', img: 'https://images.unsplash.com/photo-1588444837495-c6cfeb53f32d?auto=format&fit=crop&w=800&q=80', metalCost: 5400, stoneCost: 4800, makingCost: 1700 }
];

let reviews = [
  { name: 'Aisha Kapoor', city: 'New Delhi', rating: 5, item: 'Aurelia Crown Solitaire Ring', text: 'Ordered via WhatsApp concierge and received the IGI-certified solitaire in 48 hours. The finish and brilliance are truly royal!' },
  { name: 'Rohan Malhotra', city: 'Mumbai', rating: 5, item: 'Royal Sculpted Gold Cuff Bangles', text: 'Loved the transparent price breakdown showing metal, making, and GST clearly. BIS 916 HUID verified immediately.' },
  { name: 'Meera Rathore', city: 'Jaipur', rating: 5, item: 'Nizam Heritage Kundan Necklace', text: 'Wore this Kundan masterpiece at our family wedding and everyone complimented it. FAIZ JEWELLERS craftsmanship is unmatched.' }
];


