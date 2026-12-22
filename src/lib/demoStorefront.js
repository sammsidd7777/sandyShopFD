const productGroups = [
  {
    key: "footwear",
    category: "Footwear",
    type: "Lifestyle sneakers",
    brands: ["nike", "adidas", "puma", "new balance"],
    names: ["Cloudline Runner", "Studio Court Low", "Everyday Pace Knit", "Retro Track 82"],
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=900&q=85",
    ],
    price: 2890,
    step: 230,
    sizes: ["6", "7", "8", "9", "10"],
    description: "A versatile everyday sneaker with a cushioned footbed, durable outsole and considered details for comfortable all-day wear.",
  },
  {
    key: "apparel",
    category: "Apparel",
    type: "Everyday essentials",
    brands: ["sandy studio", "nike", "adidas", "puma"],
    names: ["Heavyweight Cotton Tee", "Relaxed Studio Hoodie", "Everyday Track Pant", "Soft Touch Crewneck"],
    images: [
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=85",
    ],
    price: 1190,
    step: 170,
    sizes: ["XS", "S", "M", "L", "XL"],
    description: "An easy-to-style wardrobe staple with a soft hand feel, comfortable everyday fit and clean, versatile finishing.",
  },
  {
    key: "accessories",
    category: "Accessories",
    type: "Daily carry",
    brands: ["sandy studio", "nike", "adidas", "puma"],
    names: ["Everyday Crossbody Bag", "Transit Backpack 18L", "Classic Cotton Cap", "Studio Weekender"],
    images: [
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1575428652377-a2d80e2277fc?auto=format&fit=crop&w=900&q=85",
    ],
    price: 590,
    step: 130,
    sizes: ["One size"],
    description: "A practical everyday accessory with durable materials, useful storage and a clean silhouette for your daily kit.",
  },
];

export const demoProducts = productGroups.flatMap((group) =>
  group.names.map((name, index) => {
    const productNumber = String(index + 1).padStart(2, "0");
    const productPrice = group.price + index * group.step;
    return {
      _id: `demo-preview-${group.key}-${productNumber}`,
      demoPreview: true,
      isDemo: true,
      productName: name,
      productBrand: group.brands[index],
      productPrice,
      discountedPrice: Math.round((productPrice * (index % 2 === 0 ? 0.85 : 0.92)) / 10) * 10,
      productCategory: group.category,
      productType: group.type,
      productDescription: group.description,
      productImg: [group.images[index]],
      sku: `PREVIEW-${group.key.slice(0, 3).toUpperCase()}-${productNumber}`,
      stockQuantity: 8 + index * 3,
      variants: group.sizes.map((size, variantIndex) => ({
        size,
        color: ["Black", "Stone", "Olive", "Cloud"][variantIndex % 4],
        sku: `PREVIEW-${group.key.slice(0, 3).toUpperCase()}-${productNumber}-${variantIndex + 1}`,
        stockQuantity: 4 + variantIndex,
      })),
    };
  })
);

const demoBanners = [
  {
    _id: "demo-preview-banner-footwear",
    title: "Made for every day",
    subtitle: "Explore new-season essentials.",
    imageUrl: productGroups[0].images[1],
    ctaText: "Shop footwear",
    href: "/shop",
    isDemo: true,
  },
  {
    _id: "demo-preview-banner-apparel",
    title: "Soft layers, easy days",
    subtitle: "Comfort-first pieces for the everyday.",
    imageUrl: productGroups[1].images[1],
    ctaText: "Shop apparel",
    href: "/shop",
    isDemo: true,
  },
  {
    _id: "demo-preview-banner-accessories",
    title: "Ready when you are",
    subtitle: "Thoughtful accessories for daily carry.",
    imageUrl: productGroups[2].images[1],
    ctaText: "Explore accessories",
    href: "/shop",
    isDemo: true,
  },
];

const demoCoupons = [
  { _id: "demo-preview-coupon-welcome", code: "WELCOME10", description: "10% off a first order", isDemo: true },
  { _id: "demo-preview-coupon-weekend", code: "WEEKEND", description: "10% off orders over ₹2,000", isDemo: true },
];

export const resolveStorefront = (data) => {
  const liveProducts = Array.isArray(data?.products) ? data.products : [];
  const demoMode = liveProducts.length === 0;
  const products = demoMode ? demoProducts : liveProducts;

  return {
    products,
    bestSellers: data?.bestSellers?.length
      ? data.bestSellers
      : demoMode
        ? demoProducts.slice(0, 8)
        : products.slice(0, 8),
    bigDiscount: data?.bigDiscount?.length
      ? data.bigDiscount
      : demoMode
        ? demoProducts.slice(4, 8)
        : products.filter((product) => product.discountedPrice > 0 && product.discountedPrice < product.productPrice).slice(0, 4),
    newArrivals: data?.newArrivals?.length
      ? data.newArrivals
      : demoMode
        ? demoProducts.slice(8, 12)
        : products.slice(-4),
    banners: data?.banners?.length ? data.banners : demoMode ? demoBanners : [],
    coupons: data?.coupons?.length ? data.coupons : demoMode ? demoCoupons : [],
    demoMode,
  };
};

export const findDemoProduct = (id) => demoProducts.find((product) => product._id === id);
