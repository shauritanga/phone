import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { paginationArgs, PaginationDto } from "../common/dto/pagination.dto";
import { PrismaService } from "../prisma/prisma.service";

type AuditInput = {
  actorId?: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Prisma.InputJsonValue;
  ipAddress?: string;
};

@Injectable()
export class AuditLogsService {
  constructor(private readonly prisma: PrismaService) {}

  create(input: AuditInput) {
    return this.prisma.auditLog.create({
      data: {
        actorId: input.actorId,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId,
        metadata: input.metadata,
        ipAddress: input.ipAddress
      }
    });
  }

  async findAll(query: PaginationDto) {
    const { skip, take, page, limit } = paginationArgs(query);
    const where = query.search
      ? {
          OR: [
            { action: { contains: query.search, mode: "insensitive" as const } },
            { entityType: { contains: query.search, mode: "insensitive" as const } },
            { entityId: { contains: query.search, mode: "insensitive" as const } }
          ]
        }
      : {};
    const [items, total] = await Promise.all([
      this.prisma.auditLog.findMany({ where, skip, take, orderBy: { createdAt: "desc" } }),
      this.prisma.auditLog.count({ where })
    ]);
    return { items, meta: { page, limit, total } };
  }
}
