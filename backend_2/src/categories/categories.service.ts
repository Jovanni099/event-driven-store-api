import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { db } from '../prisma/db.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';

@Injectable()
export class CategoriesService {
  // POST /categories
  async createCategory(dto: CreateCategoryDto) {
    return db.orm.public.Category.create({
      name: dto.name,
      slug: dto.slug,
      description: dto.description,
      isActive: dto.isActive ?? true,
    });
  }

  // GET /categories
  async findAllCategories() {
    return db.orm.public.Category.all();
  }

  // GET /categories/:id
  async findCategoryById(id: string) {
    const category = await db.orm.public.Category.whereUnique({ id }).first();

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  // PATCH /categories/:id
  async updateCategory(id: string, dto: UpdateCategoryDto) {
    const category = await db.orm.public.Category.where({ id }).update(dto);

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  // DELETE /categories/:id
  async deleteCategory(id: string) {
    const category = await db.orm.public.Category.where({ id }).update({
      isActive: false,
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  // PATCH /categories/:id/restore
  async restoreCategory(id: string) {
    const category = await db.orm.public.Category.where({ id }).update({
      isActive: true,
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }
}
