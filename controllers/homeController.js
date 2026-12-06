const Artwork = require('../models/Artwork');
const { FALLBACK_ARTWORKS, isUiOnlyShowcaseWithoutDb } = require('../config/fallbackArtworks');

const GALLERY_CATEGORIES = [
  { id: 'all', name: 'All Artworks' },
  { id: 'hyper-realistic', name: 'Hyper-Realistic' },
  { id: 'couple & wedding', name: 'Couple & Wedding' },
  { id: 'celebrity & icons', name: 'Celebrity & Icons' },
  { id: 'pet portraits', name: 'Pet Portraits' },
  { id: 'wildlife & nature', name: 'Wildlife & Nature' }
];

async function fetchGalleryData(category = 'all') {
  let artworks;
  let featuredArtworks;

  if (isUiOnlyShowcaseWithoutDb()) {
    const normalizedCategory = category.toLowerCase();
    artworks = (category && normalizedCategory !== 'all')
      ? FALLBACK_ARTWORKS.filter((art) => (art.category || '').toLowerCase() === normalizedCategory)
      : FALLBACK_ARTWORKS;
    featuredArtworks = FALLBACK_ARTWORKS.filter((art) => Number(art.featured) === 1).slice(0, 6);
  } else {
    const query = {};
    if (category && category !== 'all') {
      query.category = { $regex: new RegExp(`^${category}$`, 'i') };
    }

    artworks = await Artwork.find(query).sort({ _id: -1 });
    featuredArtworks = await Artwork.find({ featured: 1 }).sort({ _id: -1 }).limit(6);
  }

  return {
    artworks,
    featuredArtworks,
    categories: GALLERY_CATEGORIES,
    selectedCategory: category
  };
}

exports.getIndex = async (req, res) => {
  try {
    res.render('index', {
      pageTitle: 'Midhun Pencil Portraits | Handcrafted Realistic Fine Art Sketches'
    });
  } catch (err) {
    console.error('Error in homeController getIndex:', err);
    res.status(500).send('Internal Server Error');
  }
};

exports.getGallery = async (req, res) => {
  try {
    const category = req.query.category || 'all';
    const data = await fetchGalleryData(category);

    res.render('gallery', {
      pageTitle: 'Gallery | Midhun Pencil Portraits',
      ...data
    });
  } catch (err) {
    console.error('Error in homeController getGallery:', err);
    res.status(500).send('Internal Server Error');
  }
};

exports.getPricing = (req, res) => {
  res.render('pricing', {
    pageTitle: 'Pricing & Dimensions | Midhun Pencil Portraits'
  });
};

exports.getProcess = (req, res) => {
  res.render('process', {
    pageTitle: 'Artisan Process | Midhun Pencil Portraits'
  });
};

exports.getArtist = (req, res) => {
  res.render('artist', {
    pageTitle: 'The Artist | Midhun Pencil Portraits'
  });
};

exports.getArtworkDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const artwork = isUiOnlyShowcaseWithoutDb()
      ? FALLBACK_ARTWORKS.find((art) => String(art._id) === String(id))
      : await Artwork.findById(id);

    if (!artwork) {
      return res.status(404).json({ success: false, message: 'Artwork not found' });
    }
    res.json({ success: true, artwork });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
