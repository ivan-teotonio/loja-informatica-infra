import { DomainError } from '../middlewares/error-handler';
import {
  categoryModel,
  type Category,
  type CreateCategoryInput,
} from '../models/category.model';

export const categoryService = {
  async list(): Promise<Category[]> {
    return categoryModel.findMany();
  },

  async create(input: CreateCategoryInput): Promise<Category> {
    const name = input?.name?.trim() ?? '';

    if (name === '') {
      throw new DomainError(400, 'Nome da categoria é obrigatório');
    }

    return categoryModel.create({ name });
  },

  async remove(id: number): Promise<Category> {
    if (!Number.isInteger(id) || id <= 0) {
      throw new DomainError(400, 'ID de categoria inválido');
    }

    const category = await categoryModel.findById(id);
    if (!category) {
      throw new DomainError(404, 'Categoria não encontrada');
    }

    const productCount = await categoryModel.countProducts(id);
    if (productCount > 0) {
      throw new DomainError(
        409,
        `Não é possível excluir '${category.name}': ${productCount} produtos usam esta categoria. Reatribua os produtos antes de excluir.`,
      );
    }

    return categoryModel.remove(id);
  },
};
