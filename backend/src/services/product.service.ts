import { DomainError } from '../middlewares/error-handler';
import { categoryModel } from '../models/category.model';
import {
  productModel,
  type CreateProductInput,
  type Product,
  type ProductPage,
  type ProductQuery,
  type UpdateProductInput,
} from '../models/product.model';

function validateName(name: string): void {
  if (name.trim() === '') {
    throw new DomainError(400, 'Nome do produto é obrigatório');
  }
}

function validatePrice(price: number): void {
  if (!Number.isFinite(price) || price < 0) {
    throw new DomainError(400, 'Preço inválido');
  }
}

function validateQuantity(quantity: number): void {
  if (!Number.isInteger(quantity) || quantity < 0) {
    throw new DomainError(400, 'Quantidade inválida');
  }
}

function validateCategoryId(categoryId: number): void {
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    throw new DomainError(400, 'ID de categoria inválido');
  }
}

function validateProductId(id: number): void {
  if (!Number.isInteger(id) || id <= 0) {
    throw new DomainError(400, 'ID de produto inválido');
  }
}

export const productService = {
  async list(query: ProductQuery): Promise<ProductPage> {
    return productModel.findMany(query);
  },

  async create(input: CreateProductInput): Promise<Product> {
    validateName(input.name);
    validatePrice(input.price);
    validateQuantity(input.quantity);
    validateCategoryId(input.categoryId);

    const category = await categoryModel.findById(input.categoryId);
    if (!category) {
      throw new DomainError(404, 'Categoria não encontrada');
    }

    return productModel.create({
      ...input,
      name: input.name.trim(),
      description: input.description ?? null,
      imageUrl: input.imageUrl ?? null,
    });
  },

  async findById(id: number): Promise<Product> {
    validateProductId(id);

    const product = await productModel.findById(id);
    if (!product) {
      throw new DomainError(404, 'Produto não encontrado');
    }

    return product;
  },

  async update(id: number, input: UpdateProductInput): Promise<Product> {
    validateProductId(id);

    const existing = await productModel.findById(id);
    if (!existing) {
      throw new DomainError(404, 'Produto não encontrado');
    }

    if (input.name !== undefined) validateName(input.name);
    if (input.price !== undefined) validatePrice(input.price);
    if (input.quantity !== undefined) validateQuantity(input.quantity);

    if (input.categoryId !== undefined) {
      validateCategoryId(input.categoryId);
      const category = await categoryModel.findById(input.categoryId);
      if (!category) {
        throw new DomainError(404, 'Categoria não encontrada');
      }
    }

    return productModel.update(id, {
      ...input,
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
    });
  },

  async remove(id: number): Promise<void> {
    validateProductId(id);

    const existing = await productModel.findById(id);
    if (!existing) {
      throw new DomainError(404, 'Produto não encontrado');
    }

    await productModel.remove(id);
  },
};
