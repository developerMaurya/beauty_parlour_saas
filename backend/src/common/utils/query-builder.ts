export interface StandardListQuery {
  page?: number | string;
  limit?: number | string;
  search?: string;
  status?: string;
  category?: string;
  vertical?: string;
  from?: string;
  to?: string;
  sortBy?: string;
  sortOrder?: string;
}

export interface ParsedListQuery {
  page: number;
  limit: number;
  skip: number;
  search: string;
  orderBy: Record<string, 'asc' | 'desc'>;
}

export function parseListQuery(
  query: StandardListQuery = {},
  allowedSortFields: string[] = ['createdAt'],
  defaultSortField = 'createdAt',
): ParsedListQuery {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(200, Math.max(1, Number(query.limit) || 50));
  const skip = (page - 1) * limit;
  const search = typeof query.search === 'string' ? query.search.trim() : '';
  const candidateSort = typeof query.sortBy === 'string' ? query.sortBy.trim() : '';
  const sortField = allowedSortFields.includes(candidateSort) ? candidateSort : defaultSortField;
  const sortOrder: 'asc' | 'desc' = String(query.sortOrder || 'desc').toLowerCase() === 'asc' ? 'asc' : 'desc';

  return {
    page,
    limit,
    skip,
    search,
    orderBy: { [sortField]: sortOrder },
  };
}

export function buildSearchOr(search: string, fields: string[]) {
  if (!search || fields.length === 0) return undefined;
  return fields.map((field) => ({
    [field]: { contains: search, mode: 'insensitive' as const },
  }));
}

export function withLegacyId<T extends { id: string }>(row: T): T & { _id: string } {
  return { ...row, _id: row.id };
}

export async function executePagedQuery<T extends { id: string }>(
  delegate: {
    findMany: (args: any) => Promise<T[]>;
    count: (args: any) => Promise<number>;
  },
  where: Record<string, any>,
  parsed: ParsedListQuery,
  select?: Record<string, any>,
  include?: Record<string, any>,
) {
  const findArgs: Record<string, any> = {
    where,
    orderBy: parsed.orderBy,
    skip: parsed.skip,
    take: parsed.limit,
  };
  if (select) findArgs.select = select;
  else if (include) findArgs.include = include;

  const [rows, total] = await Promise.all([
    delegate.findMany(findArgs),
    delegate.count({ where }),
  ]);

  return {
    items: rows.map(withLegacyId),
    meta: {
      total,
      page: parsed.page,
      limit: parsed.limit,
      totalPages: Math.max(1, Math.ceil(total / parsed.limit)),
    },
  };
}
