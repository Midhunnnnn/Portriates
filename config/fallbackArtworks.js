// Snapshot of the 6 existing gallery artworks for temporary UI-only Vercel showcase
// Preserves exact MongoDB sorting order (_id: -1), metadata, and migrated Cloudinary URLs.
const FALLBACK_ARTWORKS = [
  {
    _id: '6ae0cea8831c7eec08941654',
    id: '6ae0cea8831c7eec08941654',
    title: 'Cute Siblings',
    category: 'Hyper-Realistic',
    medium: 'Graphite & Charcoal Blend',
    size: 'A3 (11.7 x 16.5 in)',
    price: 3200,
    description: 'Charcoal Powder, White Gouache Highlights, Carbon Pencil & Blending Stumps',
    image_url: 'https://res.cloudinary.com/gwm7gsv8/image/upload/v1794322693/midhun-portraits/artworks/artwork-6ae0cea8831c7eec08941654.jpg',
    featured: 1,
    created_at: '2026-10-27T16:17:44.870Z'
  },
  {
    _id: '6ae0bd805777dc83b07d75d0',
    id: '6ae0bd805777dc83b07d75d0',
    title: 'Sweet Gift For Your Favourite Teacher',
    category: 'Celebrity & Icons',
    medium: 'Charcoal Powder & White Gouache Highlights',
    size: 'A2 (16.5 x 23.4 in)',
    price: 2700,
    description: 'Sketching accents, and rich striped shadows.',
    image_url: 'https://res.cloudinary.com/gwm7gsv8/image/upload/v1794322697/midhun-portraits/artworks/artwork-6ae0bd805777dc83b07d75d0.jpg',
    featured: 1,
    created_at: '2026-10-27T15:04:32.915Z'
  },
  {
    _id: '6ae0bd805777dc83b07d75cf',
    id: '6ae0bd805777dc83b07d75cf',
    title: 'Birthday Gift',
    category: 'Hyper-Realistic',
    medium: 'Graphite & Warm Charcoal Tint',
    size: 'A4 (8.3 x 11.7 in)',
    price: 2200,
    description: 'A timeless heirloom portrait capturing smile, hair details, and soft ambient lighting.',
    image_url: 'https://res.cloudinary.com/gwm7gsv8/image/upload/v1794322699/midhun-portraits/artworks/artwork-6ae0bd805777dc83b07d75cf.jpg',
    featured: 0,
    created_at: '2026-10-27T15:04:32.914Z'
  },
  {
    _id: '6ae0bd805777dc83b07d75cc',
    id: '6ae0bd805777dc83b07d75cc',
    title: 'An Ufinished drawing of a Cutie..',
    category: 'Hyper-Realistic',
    medium: 'Graphite 2B-8B & Eraser Sculpting',
    size: 'A3 (11.7 x 16.5 in)',
    price: 1300,
    description: 'Detailed rendering technique bringing warmth and soul into an authentic hand-drawn tribute.',
    image_url: 'https://res.cloudinary.com/gwm7gsv8/image/upload/v1794322731/midhun-portraits/artworks/artwork-6ae0bd805777dc83b07d75cc.jpg',
    featured: 1,
    created_at: '2026-10-27T15:04:32.907Z'
  },
  {
    _id: '6ae0bd805777dc83b07d75cb',
    id: '6ae0bd805777dc83b07d75cb',
    title: 'OLD ONE',
    category: 'Celebrity & Icons',
    medium: 'Pure Charcoal Powder & Tombow Mono Zero',
    size: 'A3 (11.7 x 16.5 in)',
    price: 1000,
    description: 'Cinematic tribute sketch with dramatic chiaroscuro contrast, deep velvety blacks, and sharp highlight sculpting.',
    image_url: 'https://res.cloudinary.com/gwm7gsv8/image/upload/v1794322741/midhun-portraits/artworks/artwork-6ae0bd805777dc83b07d75cb.jpg',
    featured: 1,
    created_at: '2026-10-27T15:04:32.905Z'
  },
  {
    _id: '6ae0bd805777dc83b07d75ca',
    id: '6ae0bd805777dc83b07d75ca',
    title: 'Vows',
    category: 'Hyper-Realistic',
    medium: 'Charcoal & Graphite on Brustro 250 GSM',
    size: 'A3 (11.7 x 16.5 in)',
    price: 1300,
    description: 'Portrait created from photograph with soft charcoal gradients.',
    image_url: 'https://res.cloudinary.com/gwm7gsv8/image/upload/v1794322756/midhun-portraits/artworks/artwork-6ae0bd805777dc83b07d75ca.jpg',
    featured: 1,
    created_at: '2026-10-27T15:04:32.903Z'
  }
];

function isUiOnlyShowcaseWithoutDb() {
  return Boolean(process.env.VERCEL && !process.env.MONGODB_URI);
}

function parseCookies(cookieHeader = '') {
  const out = {};
  if (!cookieHeader) return out;
  cookieHeader.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      if (k) out[k] = decodeURIComponent(v);
    }
  });
  return out;
}

function saveDemoOrderCookie(res, orderObj) {
  const payload = Buffer.from(JSON.stringify(orderObj), 'utf8').toString('base64url');
  const isHttps = Boolean(
    res.req && (res.req.secure || res.req.headers['x-forwarded-proto'] === 'https')
  );
  res.cookie('demo_order', payload, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
    maxAge: 24 * 60 * 60 * 1000
  });
}

function readDemoOrderCookie(req, orderNumber) {
  try {
    const cookies = parseCookies(req.headers && req.headers.cookie);
    if (!cookies.demo_order) return null;
    const order = JSON.parse(Buffer.from(cookies.demo_order, 'base64url').toString('utf8'));
    if (order && String(order.order_number) === String(orderNumber)) {
      return order;
    }
  } catch (_) {}
  return null;
}

module.exports = {
  FALLBACK_ARTWORKS,
  isUiOnlyShowcaseWithoutDb,
  saveDemoOrderCookie,
  readDemoOrderCookie
};

