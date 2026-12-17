import { create } from 'zustand';
import { products as defaultProducts, categories as defaultCategories } from '@/lib/data';
import { business } from '@/lib/industrial';

/* ── Types ── */

export type ProductData = typeof defaultProducts[0];

export interface ContactInfo {
  whatsappNumber: string;
  inquiryEmail: string;
  phoneDisplay: string;
}

export interface Settings {
  siteTitle: string;
  heroText: string;
  contactInfo: ContactInfo;
  products: typeof defaultProducts;
  categories: typeof defaultCategories;
  visibleProducts: string[];
  bannerSlides: { id?: string; image?: string; text: string }[];
  exploreConfig: Record<string, { relatedProducts: string[], galleryImagesCount: number }>;
}

export interface AdminStore {
  isAuthenticated: boolean;
  isLoaded: boolean;
  settings: Settings;
  login: () => void;
  logout: () => void;
  updateSettings: (newSettings: Partial<Settings>) => Promise<void>;
  loadSettings: () => Promise<void>;
  
  isInquiryOpen: boolean;
  inquiryProductSlug: string;
  openInquiry: (slug?: string) => void;
  closeInquiry: () => void;

  updateContactInfo: (info: Partial<ContactInfo>) => Promise<void>;
  updateExploreConfig: (slug: string, config: Partial<{ relatedProducts: string[], galleryImagesCount: number }>) => Promise<void>;
  updateProduct: (slug: string, updates: Partial<ProductData>) => Promise<void>;
  updateProductTranslation: (slug: string, lang: 'en'|'hi'|'gu', updates: Partial<ProductData['translations']['en']>) => Promise<void>;
  updateProductSpecs: (slug: string, updates: Partial<ProductData['specs']>) => Promise<void>;
  updateProductGallery: (slug: string, gallery: string[]) => Promise<void>;
  addProduct: (product: ProductData) => Promise<void>;
  removeProduct: (slug: string) => Promise<void>;
}

export const INQUIRY_EMAIL = business.email;

// Old Supabase snapshots can override the contact defaults.
function inquiryAddress(value?: string) {
  const email = typeof value === "string" ? value.trim() : "";
  if (!email || /^sales@krishnascale(?:\.(?:in|com))?$/i.test(email) ||
      !/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(email)) return INQUIRY_EMAIL;
  return email;
}

const DEFAULT_SETTINGS: Settings = {
  siteTitle: "Krishna Scale",
  heroText: "Precision Industrial Weighing Solutions",
  contactInfo: {
    whatsappNumber: business.whatsapp,
    inquiryEmail: INQUIRY_EMAIL,
    phoneDisplay: business.phone
  },
  products: defaultProducts,
  categories: defaultCategories,
  visibleProducts: defaultProducts.map(p => p.slug),
  bannerSlides: [
    { text: "HEAVY DUTY PLATFORMS" },
    { text: "PRECISION CALIBRATION" },
    { text: "INDUSTRIAL GRADE" },
    { text: "ANNUAL MAINTENANCE" }
  ],
  exploreConfig: {}
};

// A fallback to local storage if DB is not reachable
const LOCAL_STORAGE_KEY = 'krishna_admin_settings';
const AUTH_STORAGE_KEY = 'krishna_admin_auth';

export const useAdminStore = create<AdminStore>((set, get) => ({
  isAuthenticated: localStorage.getItem(AUTH_STORAGE_KEY) === 'true',
  isLoaded: false,
  settings: DEFAULT_SETTINGS,
  isInquiryOpen: false,
  inquiryProductSlug: '',

  openInquiry: (slug = '') => set({ isInquiryOpen: true, inquiryProductSlug: slug }),
  closeInquiry: () => set({ isInquiryOpen: false, inquiryProductSlug: '' }),

  login: () => {
    localStorage.setItem(AUTH_STORAGE_KEY, 'true');
    set({ isAuthenticated: true });
  },
  
  logout: () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    set({ isAuthenticated: false });
  },

  loadSettings: async () => {
    // Fetch from Supabase directly since supabase.ts handles credentials
    try {
      const { supabase } = await import('@/lib/supabase');
      const { data, error } = await supabase
        .from('settings')
        .select('data')
        .eq('id', 'krishna-scale-admin')
        .abortSignal(AbortSignal.timeout(8000))
        .single();
        
      if (error) {
        throw error;
      }

      if (data && data.data) {
        const contact = data.data.contactInfo;
        set({
          settings: {
            ...DEFAULT_SETTINGS, ...data.data,
            contactInfo: {
              ...DEFAULT_SETTINGS.contactInfo, ...contact,
              inquiryEmail: inquiryAddress(contact?.inquiryEmail),
            },
          },
          isLoaded: true,
        });
      } else {
        set({ settings: DEFAULT_SETTINGS, isLoaded: true });
      }
    } catch (error) {
      console.error("Error fetching settings from Supabase:", error);
      // Fallback to defaults on error
      set({ settings: DEFAULT_SETTINGS, isLoaded: true });
    }
  },

  updateSettings: async (newSettings: Partial<Settings>) => {
    const current = get().settings;
    const updated = { ...current, ...newSettings };
    
    // Optimistic local update
    set({ settings: updated });

    try {
      const { supabase } = await import('@/lib/supabase');
      const { error } = await supabase
        .from('settings')
        .upsert({ id: 'krishna-scale-admin', data: updated });
        
      if (error) {
        if (error.code === '413' || error.message.includes('payload')) {
          alert("Error: The image sizes are too large to save! Please upload smaller images.");
        } else {
          alert("Error saving settings: " + error.message);
        }
        // Revert optimistic update
        set({ settings: current });
        throw error;
      }
    } catch (error) {
      console.error("Error saving settings to Supabase:", error);
      // Revert if it wasn't caught by the if(error) block (e.g. network failure)
      set({ settings: current });
    }
  },

  updateContactInfo: async (info) => {
    const current = get().settings.contactInfo;
    await get().updateSettings({ contactInfo: { ...current, ...info } });
  },
  
  updateExploreConfig: async (slug, config) => {
    const current = get().settings.exploreConfig || {};
    const productConfig = current[slug] || { relatedProducts: [], galleryImagesCount: 4 };
    await get().updateSettings({ 
      exploreConfig: { ...current, [slug]: { ...productConfig, ...config } } 
    });
  },

  updateProduct: async (slug, updates) => {
    const products = [...get().settings.products];
    const index = products.findIndex(p => p.slug === slug);
    if (index >= 0) {
      products[index] = { ...products[index], ...updates };
      await get().updateSettings({ products });
    }
  },

  updateProductTranslation: async (slug, lang, updates) => {
    const products = [...get().settings.products];
    const index = products.findIndex(p => p.slug === slug);
    if (index >= 0) {
      const p = products[index];
      products[index] = { 
        ...p, 
        translations: { 
          ...p.translations, 
          [lang]: { ...p.translations[lang as 'en'|'hi'|'gu'], ...updates } 
        } 
      };
      await get().updateSettings({ products });
    }
  },

  updateProductSpecs: async (slug, updates) => {
    const products = [...get().settings.products];
    const index = products.findIndex(p => p.slug === slug);
    if (index >= 0) {
      const p = products[index];
      products[index] = { 
        ...p, 
        specs: { ...(p.specs || {}), ...updates } as any
      };
      await get().updateSettings({ products });
    }
  },

  updateProductGallery: async (slug, gallery) => {
    const products = [...get().settings.products];
    const index = products.findIndex(p => p.slug === slug);
    if (index >= 0) {
      products[index] = { ...products[index], gallery };
      await get().updateSettings({ products });
    }
  },

  addProduct: async (product) => {
    const products = [...get().settings.products, product];
    const visibleProducts = [...get().settings.visibleProducts, product.slug];
    await get().updateSettings({ products, visibleProducts });
  },

  removeProduct: async (slug) => {
    const products = get().settings.products.filter(p => p.slug !== slug);
    const visibleProducts = get().settings.visibleProducts.filter(s => s !== slug);
    await get().updateSettings({ products, visibleProducts });
  }
}));
