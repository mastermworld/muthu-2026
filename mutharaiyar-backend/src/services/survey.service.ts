import { Prisma, PrismaClient } from '@prisma/client';
import { generateMemberCode, isMemberCode, normalizeMemberCode } from '../utils/memberCode';

const prisma = new PrismaClient();
// postalCode support added

const MEMBER_CODE_ATTEMPTS = 5;

const isMemberCodeClash = (err: unknown) =>
  err instanceof Prisma.PrismaClientKnownRequestError &&
  err.code === 'P2002' &&
  String((err.meta as { target?: unknown } | undefined)?.target ?? '').includes('memberCode');


export const findSurveyByMobileOrEmail = async (mobile: string, email: string, altMobile?: string) => {
  const orConditions: object[] = [{ mobile }, { email }];
  if (altMobile) orConditions.push({ altMobile });
  return prisma.survey.findFirst({
    where: { OR: orConditions },
    select: { id: true, mobile: true, email: true, altMobile: true },
  });
};

export const createSurvey = async (surveyData: Record<string, unknown>) => {
  for (let attempt = 1; ; attempt++) {
    try {
      return await prisma.survey.create({
        data: { ...surveyData, memberCode: generateMemberCode() } as any,
      });
    } catch (err) {
      if (!isMemberCodeClash(err) || attempt >= MEMBER_CODE_ATTEMPTS) throw err;
    }
  }
};

export const getAllSurveys = async () => {
  return prisma.survey.findMany({ orderBy: { createdAt: 'desc' } });
};

export const getSurveyById = async (id: number) => {
  return prisma.survey.findUnique({ where: { id } });
};

export const getSurveysWithPagination = async (page: number = 1, limit: number = 10) => {
  const skip = (page - 1) * limit;

  const [surveys, total] = await Promise.all([
    prisma.survey.findMany({ skip, take: limit, orderBy: { createdAt: 'desc' } }),
    prisma.survey.count(),
  ]);

  return {
    surveys,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1,
    },
  };
};

// Public lookup: no numeric-ID search, since sequential IDs let anyone walk through members.
export const searchMemberByQuery = async (query: string) => {
  if (isMemberCode(query)) {
    const byCode = await prisma.survey.findUnique({ where: { memberCode: normalizeMemberCode(query) } });
    if (byCode) return byCode;
  }

  const byEmail = await prisma.survey.findFirst({ where: { email: query } });
  if (byEmail) return byEmail;

  const byPhone = await prisma.survey.findFirst({ where: { mobile: query } });
  if (byPhone) return byPhone;

  return prisma.survey.findFirst({
    where: { fullName: { contains: query } },
  });
};

export const searchMembersByQuery = async (query: string, limit: number = 10) => {
  if (!query || query.length < 2) return [];

  return prisma.survey.findMany({
    where: {
      OR: [
        { memberCode: { contains: normalizeMemberCode(query) } },
        { fullName: { contains: query } },
        { email: { contains: query } },
        { mobile: { contains: query } },
      ],
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
};
