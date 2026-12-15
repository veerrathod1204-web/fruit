import { Product, ProductCategory, UnitType } from '../types';
import { INITIAL_PRODUCTS } from '../data/sampleProducts';

const STORAGE_KEY = 'nitin_fresh_products_v1';

export class ProductService {
  private static getStoredProducts(): Product[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.warn('Could not read from local storage, using initial sample products', e);
    }
    // Seed initial products
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_PRODUCTS));
    return INITIAL_PRODUCTS;
  }

  private static saveProducts(products: Product[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    } catch (e) {
      console.error('Could not save products to local storage', e);
    }
  }

  // Get all active products
  static async getAllProducts(): Promise<Product[]> {
    // Simulated network latency for realistic loading states
    await new Promise((r) => setTimeout(r, 120));
    return this.getStoredProducts();
  }

  // Get product by id
  static async getProductById(id: string): Promise<Product | null> {
    const products = this.getStoredProducts();
    const found = products.find((p) => p.id === id);
    return found || null;
  }

  // Purely independent client search (no AI dependency)
  static async searchAndFilter({
    query = '',
    category = 'all' as ProductCategory,
    inStockOnly = false,
    organicOnly = false,
    sortBy = 'popular' as 'popular' | 'price-low' | 'price-high' | 'rating'
  }): Promise<Product[]> {
    const products = this.getStoredProducts();
    const cleanQuery = query.trim().toLowerCase();

    let filtered = products.filter((p) => {
      // Category filter
      if (category !== 'all' && p.category !== category) {
        return false;
      }

      // Stock filter
      if (inStockOnly && !p.inStock) {
        return false;
      }

      // Organic filter
      if (organicOnly && !p.isOrganic) {
        return false;
      }

      // Search query filter (matches English name, Hindi name, description, or origin)
      if (cleanQuery) {
        const matchesName = p.name.toLowerCase().includes(cleanQuery);
        const matchesHindi = p.hindiName ? p.hindiName.toLowerCase().includes(cleanQuery) : false;
        const matchesDesc = p.description.toLowerCase().includes(cleanQuery);
        const matchesOrigin = p.origin.toLowerCase().includes(cleanQuery);
        return matchesName || matchesHindi || matchesDesc || matchesOrigin;
      }

      return true;
    });

    // Sort order
    if (sortBy === 'price-low') {
      filtered.sort((a, b) => a.unitOptions[0].price - b.unitOptions[0].price);
    } else if (sortBy === 'price-high') {
      filtered.sort((a, b) => b.unitOptions[0].price - a.unitOptions[0].price);
    } else if (sortBy === 'rating') {
      filtered.sort((a, b) => b.rating - a.rating);
    } else {
      // Popular / default
      filtered.sort((a, b) => (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0));
    }

    return filtered;
  }

  // Admin: Create product
  static async createProduct(product: Omit<Product, 'id'>): Promise<Product> {
    const products = this.getStoredProducts();
    const newProduct: Product = {
      ...product,
      id: `prod-${Date.now()}`
    };
    products.unshift(newProduct);
    this.saveProducts(products);
    return newProduct;
  }

  // Admin: Update product
  static async updateProduct(id: string, updates: Partial<Product>): Promise<Product> {
    const products = this.getStoredProducts();
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) {
      throw new Error(`Product with ID ${id} not found.`);
    }
    const updated = { ...products[index], ...updates };
    products[index] = updated;
    this.saveProducts(products);
    return updated;
  }

  // Admin: Quick stock toggle or quantity change
  static async updateStock(id: string, stockQuantity: number, inStock?: boolean): Promise<Product> {
    return this.updateProduct(id, {
      stockQuantity,
      inStock: inStock !== undefined ? inStock : stockQuantity > 0
    });
  }

  // Admin: Delete product
  static async deleteProduct(id: string): Promise<boolean> {
    const products = this.getStoredProducts();
    const filtered = products.filter((p) => p.id !== id);
    this.saveProducts(filtered);
    return true;
  }

  // Reset to factory sample data
  static async resetCatalog(): Promise<Product[]> {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_PRODUCTS));
    return INITIAL_PRODUCTS;
  }
}
