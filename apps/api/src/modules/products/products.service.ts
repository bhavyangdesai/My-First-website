import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async findAll(categorySlug?: string, isFeatured?: boolean) {
    const where: any = { isAvailable: true };
    if (isFeatured !== undefined) {
      where.isFeatured = isFeatured;
    }
    if (categorySlug) {
      where.category = { slug: categorySlug };
    }

    const products = await this.prisma.product.findMany({
      where,
      include: {
        category: true,
        variants: true,
        addons: { where: { isAvailable: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return products.map((p) => ({
      ...p,
      dietaryTags: JSON.parse(p.dietaryTags || '[]'),
    }));
  }

  async findAdminAll() {
    const products = await this.prisma.product.findMany({
      include: {
        category: true,
        variants: true,
        addons: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return products.map((p) => ({
      ...p,
      dietaryTags: JSON.parse(p.dietaryTags || '[]'),
    }));
  }

  async findBySlug(slug: string) {
    const product = await this.prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        variants: true,
        addons: { where: { isAvailable: true } },
      },
    });

    if (!product) {
      throw new NotFoundException(`Product with slug ${slug} not found`);
    }

    return {
      ...product,
      dietaryTags: JSON.parse(product.dietaryTags || '[]'),
    };
  }

  async findById(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        variants: true,
        addons: true,
      },
    });

    if (!product) {
      throw new NotFoundException(`Product with id ${id} not found`);
    }

    return {
      ...product,
      dietaryTags: JSON.parse(product.dietaryTags || '[]'),
    };
  }

  async create(data: {
    categoryId: string;
    name: string;
    slug: string;
    description: string;
    basePrice: number;
    imageUrl: string;
    model3dUrl?: string;
    isAvailable?: boolean;
    isFeatured?: boolean;
    dietaryTags?: string[];
    preparationTimeMinutes?: number;
    variants?: { name: string; priceDelta: number; isDefault?: boolean }[];
    addons?: { name: string; price: number }[];
  }) {
    return this.prisma.product.create({
      data: {
        categoryId: data.categoryId,
        name: data.name,
        slug: data.slug,
        description: data.description,
        basePrice: data.basePrice,
        imageUrl: data.imageUrl,
        model3dUrl: data.model3dUrl,
        isAvailable: data.isAvailable ?? true,
        isFeatured: data.isFeatured ?? false,
        dietaryTags: JSON.stringify(data.dietaryTags || []),
        preparationTimeMinutes: data.preparationTimeMinutes ?? 10,
        variants: {
          create: data.variants || [],
        },
        addons: {
          create: data.addons || [],
        },
      },
      include: {
        category: true,
        variants: true,
        addons: true,
      },
    });
  }

  async update(id: string, data: any) {
    const updatePayload: any = { ...data };
    if (data.dietaryTags && Array.isArray(data.dietaryTags)) {
      updatePayload.dietaryTags = JSON.stringify(data.dietaryTags);
    }
    delete updatePayload.variants;
    delete updatePayload.addons;

    return this.prisma.product.update({
      where: { id },
      data: updatePayload,
      include: {
        category: true,
        variants: true,
        addons: true,
      },
    });
  }

  async toggleAvailability(id: string) {
    const current = await this.findById(id);
    return this.prisma.product.update({
      where: { id },
      data: { isAvailable: !current.isAvailable },
    });
  }

  async delete(id: string) {
    return this.prisma.product.delete({ where: { id } });
  }
}
