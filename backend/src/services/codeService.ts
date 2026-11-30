import { ProductCode } from '../models/ProductCode';
import { Product } from '../models/Product';
import { NotFoundError } from '../utils/errors';
import { generateSecureCode, generatePin, hashPin } from '../utils/crypto';

export const codeService = {
  async generateCodes(productId: string, quantity: number, batchNumber: string) {
    const product = await Product.findById(productId);
    if (!product) {
      throw new NotFoundError('Product not found');
    }

    const codes: Array<{ code: string; pin: string; qrData: string }> = [];
    const codeDocs: any[] = [];

    for (let i = 0; i < quantity; i++) {
      let uniqueCode: string;
      let attempts = 0;

      // Ensure uniqueness
      do {
        uniqueCode = generateSecureCode(12);
        attempts++;
      } while (
        attempts < 10 &&
        (await ProductCode.findOne({ uniqueCode }))
      );

      const pin = generatePin(6);
      const pinHashed = await hashPin(pin);

      codeDocs.push({
        productId: product._id,
        uniqueCode,
        pinHash: pinHashed,
        batchId: batchNumber,
        pointsValue: product.pointsPerUnit,
        status: 'ACTIVE',
      });

      codes.push({
        code: uniqueCode,
        pin,
        qrData: uniqueCode,
      });
    }

    await ProductCode.insertMany(codeDocs);

    return {
      generatedCount: quantity,
      batchNumber,
      codes, // Plaintext PINs returned ONCE for factory printing
    };
  },

  async getAllCodes(filters?: { status?: string; productId?: string; batchId?: string }) {
    const query: any = {};
    if (filters?.status) query.status = filters.status;
    if (filters?.productId) query.productId = filters.productId;
    if (filters?.batchId) query.batchId = filters.batchId;

    const codes = await ProductCode.find(query)
      .populate('productId', 'name sku')
      .populate('redeemedBy', 'name email')
      .sort({ generatedAt: -1 })
      .lean();

    return codes.map((code: any) => ({
      id: code._id.toString(),
      code: code.uniqueCode,
      productId: code.productId?._id?.toString() || code.productId?.toString(),
      productName: code.productId?.name || 'Unknown Product',
      batchNumber: code.batchId,
      pointsValue: code.pointsValue,
      status: code.status,
      redeemedByCustomerId: code.redeemedBy?._id?.toString(),
      redeemedByCustomerName: code.redeemedBy?.name,
      redeemedAt: code.redeemedAt?.toISOString(),
      generatedAt: code.generatedAt?.toISOString() || code.createdAt?.toISOString(),
    }));
  },

  async getCodeById(id: string) {
    const code = await ProductCode.findById(id)
      .populate('productId', 'name sku')
      .populate('redeemedBy', 'name email');

    if (!code) {
      throw new NotFoundError('Code not found');
    }

    return code.toJSON();
  },

  async updateCodeStatus(id: string, status: string) {
    const code = await ProductCode.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!code) {
      throw new NotFoundError('Code not found');
    }

    return code.toJSON();
  },

  async exportBatch(batchId: string) {
    const codes = await ProductCode.find({ batchId })
      .populate('productId', 'name sku')
      .lean();

    return codes.map((code: any) => ({
      id: code._id.toString(),
      code: code.uniqueCode,
      productName: code.productId?.name || 'Unknown',
      productSku: code.productId?.sku || 'Unknown',
      batchNumber: code.batchId,
      pointsValue: code.pointsValue,
      status: code.status,
      generatedAt: code.generatedAt?.toISOString(),
    }));
  },
};
