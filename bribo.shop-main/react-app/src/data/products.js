import { supabase } from '../lib/supabase';

export const initialPRODUCTS = [
  {
    id: "classic-wood",
    name: "NIKE SB DUNK PUPPET SNAKE",
    brand: "Nike",
    price: 2099,
    originalPrice: 2599,
    sizes: ["40", "41", "42", "43", "44", "45"],
    images: ["dunkog.jpg", "dunk1.jpg", "dunk2.jpg"],
    image: "dunkog.jpg",
    tags: ["nike sb dunk","kerala"],
    desc: "Premium 10A quality. Step into timeless style with these Dunks."
  },
  {
    id: "black-modern",
    name: "NEW BALANCE 550 UNC",
    brand: "New Balance",
    price: 1749,
    originalPrice: 2199,
    sizes: ["41", "42", "43", "44", "45"],
    images: ["nb550.jpg", "shoe 1 nb.jpg", "nbs2.jpg"],
    image: "nb550.jpg",
    tags: ["new balance 550","black","minimal"],
    desc: "Step into timeless style and ultimate comfort with the New Balance 550 in White Sky Blue. Premium leather upper with breathable mesh accents."
  },
  {
    id: "gold-premium",
    name: "ADIDAS ORIGINALS SAMBA BASIC WHITE",
    brand: "Adidas",
    price: 1199,
    originalPrice: 1599,
    sizes: ["36", "37", "38", "39", "40", "41", "42", "43", "44"],
    images: ["samba1.jpg", "samba2.jpg"],
    image: "samba1.jpg",
    tags: ["samba","premium","gift"],
    desc: "Rich white finish, perfect for gifting. Unisex samba classic silhouette."
  },
  {
    id: "collage-6",
    name: "NEW BALANCE 9060 WORKWEAR",
    brand: "New Balance",
    price: 2449,
    originalPrice: 2999,
    sizes: ["40", "41", "42", "43", "44", "45"],
    images: ["nz2.jpg", "nz1.jpg"],
    image: "nz2.jpg",
    tags: ["new balance","multi"],
    desc: "New balance 9060 workwear. Futuristic design meets ultimate comfort."
  },
  {
    id: "name-art",
    name: "NIKE SB DUNK OIL AURA GREEN",
    brand: "Nike",
    price: 2200,
    originalPrice: 2800,
    sizes: ["40", "41", "42", "43", "44", "45"],
    images: ["nikemen1.jpg", "nikemen2.jpg"],
    image: "nikemen1.jpg",
    tags: ["nike dunk","custom","gift"],
    desc: "NIKE SB DUNK OIL AURA GREEN. Free shipping. Highly sought after colorway."
  },
  {
    id: "sports-star",
    name: "AIR JORDANS RETRO 1 HIGH BUBBLE GUM",
    brand: "Jordan",
    price: 1899,
    originalPrice: 2499,
    sizes: ["UK3", "UK4", "UK5", "UK6"],
    images: ["air1pink.jpg", "jordan girls.jpg"],
    image: "air1pink.jpg",
    tags: ["sports","football","kerala"],
    desc: "AIR JORDANS RETRO 1 HIGH BUBBLE GUM. UK(INDIA) SIZE ONLY. MAKE SURE TO CHECK BEFORE ORDERING."
  },
  {
    id: "wedding",
    name: "AIR JORDANS 6 JUMPMAN MVP BLACK OREO",
    brand: "Jordan",
    price: 2100,
    originalPrice: 2799,
    sizes: ["40", "41", "42", "43"],
    images: ["nikejordan black.jpg"],
    image: "nikejordan black.jpg",
    tags: ["AIR JORDAN","gift","premium"],
    desc: "AIR JORDANS 6 JUMPMAN MVP BLACK OREO. The size is euro check before ordering."
  },
  {
    id: "kids",
    name: "NIKE CORTEZ HAWKINS",
    brand: "Nike",
    price: 1499,
    originalPrice: 1999,
    sizes: ["UK-7", "UK-8", "UK-9", "UK-10"],
    images: ["cortez.jpg"],
    image: "cortez.jpg",
    tags: ["nike","cortez","fun"],
    desc: "NIKE CORTEZ HAWKINS. Green and White coloured classic."
  }
];

export const fetchProductsFromSupabase = async () => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    if (data && data.length > 0) {
      const mapped = data.map(p => ({
        id: p.id,
        name: p.title || p.name || 'Premium Sneaker',
        brand: p.brand || 'Premium',
        category: p.category || 'Sneakers',
        price: p.price,
        originalPrice: p.original_price,
        sizes: p.sizes || ["40", "41", "42", "43", "44"],
        images: p.image_urls || (p.image ? [p.image] : ["dunkog.jpg"]),
        image: (p.image_urls && p.image_urls[0]) || p.image || "dunkog.jpg",
        tags: [p.brand?.toLowerCase(), p.category?.toLowerCase()].filter(Boolean),
        desc: p.description || p.desc || 'Premium quality sneakers.',
        inStock: p.in_stock !== false,
        featured: p.featured || false
      }));

      localStorage.setItem('briboAdminProducts', JSON.stringify(mapped));
      return mapped;
    }
  } catch (err) {
    console.warn('Supabase products fetch warning. Using cached / initial products:', err);
  }

  const saved = localStorage.getItem('briboAdminProducts');
  return saved ? JSON.parse(saved) : initialPRODUCTS;
};

export const getProducts = () => {
  const saved = localStorage.getItem('briboAdminProducts');
  return saved ? JSON.parse(saved) : initialPRODUCTS;
};