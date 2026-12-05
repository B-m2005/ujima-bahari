import { ConflictException, Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { USER_PUBLIC_SELECT } from '../users/user.select';

const hash = (token: string) => createHash('sha256').update(token).digest('hex');

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto, ip?: string) {
    const existing = await this.prisma.user.findFirst({
      where: { OR: [{ email: dto.email }, { phoneNumber: dto.phoneNumber }] },
      select: { email: true },
    });
    if (existing) {
      throw new ConflictException('An account with this email or phone number already exists.');
    }
    if (dto.bmuId) {
      const bmu = await this.prisma.bmu.findUnique({ where: { id: dto.bmuId } });
      if (!bmu) throw new BadRequestException('The selected BMU does not exist.');
    }
    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.create({
      data: {
        fullName: dto.fullName,
        email: dto.email,
        phoneNumber: dto.phoneNumber,
        passwordHash,
        role: 'FISHER',
        bmuId: dto.bmuId,
      },
      select: USER_PUBLIC_SELECT,
    });
    await this.audit(user.id, 'AUTH_REGISTER', user.id, ip);
    return user;
  }

  async login(dto: LoginDto, meta: { ip?: string; userAgent?: string }) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    const valid = user ? await bcrypt.compare(dto.password, user.passwordHash) : false;
    if (!user || !valid || user.deletedAt) {
      throw new UnauthorizedException('Incorrect email or password.');
    }
    if (user.status !== 'ACTIVE') {
      throw new UnauthorizedException('This account is suspended. Contact Ujima Bahari support.');
    }
    await this.prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    await this.audit(user.id, 'AUTH_LOGIN', user.id, meta.ip);
    const tokens = await this.issueTokens(user.id, user.role, meta);
    const publicUser = await this.prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: USER_PUBLIC_SELECT });
    return { ...tokens, user: publicUser };
  }

  async refresh(refreshToken: string, meta: { ip?: string; userAgent?: string }) {
    const record = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: hash(refreshToken) },
      include: { user: true },
    });
    if (!record || record.revokedAt || record.expiresAt < new Date() || record.user.status !== 'ACTIVE' || record.user.deletedAt) {
      throw new UnauthorizedException('Your session has expired. Please sign in again.');
    }
    // Rotate: the old token can never be used again.
    await this.prisma.refreshToken.update({ where: { id: record.id }, data: { revokedAt: new Date() } });
    return this.issueTokens(record.userId, record.user.role, meta);
  }

  async logout(refreshToken: string) {
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash: hash(refreshToken), revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { success: true };
  }

  private async issueTokens(userId: string, role: string, meta: { ip?: string; userAgent?: string }) {
    const accessToken = await this.jwt.signAsync({ sub: userId, role });
    const refreshToken = randomBytes(48).toString('hex');
    const days = Number(this.config.get('REFRESH_TOKEN_TTL_DAYS') ?? 7);
    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash: hash(refreshToken),
        expiresAt: new Date(Date.now() + days * 86_400_000),
        ipAddress: meta.ip,
        userAgent: meta.userAgent?.slice(0, 255),
      },
    });
    return { accessToken, refreshToken };
  }

  private audit(actorId: string, action: string, entityId: string, ipAddress?: string) {
    return this.prisma.auditLog.create({ data: { actorId, action, entityType: 'User', entityId, ipAddress } });
  }
}
