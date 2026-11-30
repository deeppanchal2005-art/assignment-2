import { Product } from '../models/Product';
import { ProductCode } from '../models/ProductCode';
import { NotFoundError, ValidationError } from '../utils/errors';

export const productService = {
  async getAllProducts(filters?: { status?: string; category?: string }) {
    const query: any = {};
    if (filters?.status) query.status = filters.status;
    if (filters?.category) query.category = filters.category;

    const products = await Product.find(query).sort({ createdAt: -1 });
    return products.map((p) => p.toJSON());
  },

  async getProductById(id: string) {
    const product = await Product.findById(id);
    if (!product) {
      throw new NotFoundError('Product not found');
    }
    return product.toJSON();
  },

  async createProduct(data: {
    name: string;
    sku: string;
    category: string;
    description?: string;
    pointsPerProduct: number;
    status?: string;
    imageUrl?: string;
  }) {
    const product = new Product({
      name: data.name,
      sku: data.sku,
      category: data.category,
      description: data.description,
      pointsPerUnit: data.pointsPerProduct,
      status: data.status || 'ACTIVE',
      imageUrl: data.imageUrl,
    });

    await product.save();
    return product.toJSON();
  },

  async updateProduct(
    id: string,
    data: Partial<{
      name: string;
      sku: string;
      category: string;
      description: string;
      pointsPerProduct: number;
      status: string;
      imageUrl: string;
    }>
  ) {
    const updateData: any = { ...data };
    if (data.pointsPerProduct !== undefined) {
      updateData.pointsPerUnit = data.pointsPerProduct;
      delete updateData.pointsPerProduct;
    }

    const product = await Product.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      throw new NotFoundError('Product not found');
    }

    return product.toJSON();
  },

  async deleteProduct(id: string) {
    const activeCodes = await ProductCode.countDocuments({
      productId: id,
      status: 'ACTIVE',
    });

    if (activeCodes > 0) {
      throw new ValidationError(
        `Cannot delete product with ${activeCodes} active codes. Disable the codes first.`
      );
    }

    const product = await Product.findByIdAndDelete(id);
    if (!product) {
      throw new NotFoundError('Product not found');
    }

    return { success: true };
  },
};
