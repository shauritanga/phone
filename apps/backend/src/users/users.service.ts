import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as bcrypt from "bcryptjs";
import { paginationArgs, PaginationDto } from "../common/dto/pagination.dto";
import { PrismaService } from "../prisma/prisma.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService
  ) {}

  async create(dto: CreateUserDto) {
    const rounds = Number(this.config.get<string>("BCRYPT_ROUNDS") ?? 12);
    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        passwordHash: await bcrypt.hash(dto.password, rounds),
        role: dto.role,
        isActive: dto.isActive ?? true
      }
    });
    return this.sanitize(user);
  }

  async findAll(query: PaginationDto) {
    const { skip, take, page, limit } = paginationArgs(query);
    const where = query.search
      ? { OR: [{ name: { contains: query.search, mode: "insensitive" as const } }, { email: { contains: query.search, mode: "insensitive" as const } }] }
      : {};
    const [items, total] = await Promise.all([
      this.prisma.user.findMany({ where, skip, take, orderBy: { createdAt: "desc" } }),
      this.prisma.user.count({ where })
    ]);
    return { items: items.map((u) => this.sanitize(u)), meta: { page, limit, total } };
  }

  async findOne(id: string) {
    return this.sanitize(await this.prisma.user.findUniqueOrThrow({ where: { id } }));
  }

  async update(id: string, dto: UpdateUserDto) {
    const user = await this.prisma.user.update({ where: { id }, data: dto });
    return this.sanitize(user);
  }

  private sanitize<T extends { passwordHash: string; refreshTokenHash: string | null }>(user: T) {
    const { passwordHash: _passwordHash, refreshTokenHash: _refreshTokenHash, ...safeUser } = user;
    return safeUser;
  }
}
