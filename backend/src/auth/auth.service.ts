import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma.service';
import * as bcrypt from 'bcrypt';
import * as ms from 'ms';
import { Prisma } from '@prisma/client';
import { ErrorCodes } from '../common/error-codes';

export interface AuthRole {
  id: bigint;
  name: string;
  permissions: Prisma.JsonValue | null;
}

export interface AuthUser {
  id: bigint;
  tenantId: bigint;
  roleId: bigint | null;
  name: string;
  email: string;
  phone: string | null;
  status: string;
  role?: AuthRole | null;
}

interface JwtPayload {
  sub: string;
  email: string;
  tenantId: string;
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${name}. ` +
        `Set a strong random string (minimum 32 characters) before starting the server.`,
    );
  }
  return value;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(
    email: string,
    pass: string,
    tenantId?: bigint,
  ): Promise<AuthUser> {
    const whereClause: Prisma.UserWhereInput = { email };
    if (tenantId !== undefined) {
      whereClause.tenantId = tenantId;
    }

    const user = await this.prisma.user.findFirst({
      where: whereClause,
      include: {
        role: {
          select: {
            id: true,
            name: true,
            permissions: true,
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException({
        message: 'Invalid email or password',
        code: ErrorCodes.AUTH_INVALID_CREDENTIALS,
      });
    }

    if (user.status !== 'active') {
      throw new UnauthorizedException({
        message: 'User account is inactive',
        code: ErrorCodes.AUTH_USER_INACTIVE,
      });
    }

    const isMatch = await bcrypt.compare(pass, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException({
        message: 'Invalid email or password',
        code: ErrorCodes.AUTH_INVALID_CREDENTIALS,
      });
    }

    return {
      id: user.id,
      tenantId: user.tenantId,
      roleId: user.roleId,
      name: user.name,
      email: user.email,
      phone: user.phone,
      status: user.status,
      role: user.role
        ? {
            id: user.role.id,
            name: user.role.name,
            permissions: user.role.permissions,
          }
        : null,
    };
  }

  async login(user: AuthUser, ipAddress?: string, userAgent?: string) {
    const payload: JwtPayload = {
      sub: user.id.toString(),
      email: user.email,
      tenantId: user.tenantId.toString(),
    };

    const accessToken = this.jwtService.sign(payload, {
      secret: requireEnv('JWT_SECRET'),
      expiresIn: (process.env.JWT_ACCESS_EXPIRATION ?? '15m') as ms.StringValue,
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: requireEnv('JWT_REFRESH_SECRET'),
      expiresIn: (process.env.JWT_REFRESH_EXPIRATION ?? '7d') as ms.StringValue,
    });

    // Update last login timestamp
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Write audit log for login event
    await this.prisma.auditLog.create({
      data: {
        tenantId: user.tenantId,
        userId: user.id,
        entityType: 'User',
        entityId: user.id,
        action: 'login',
        newValues: JSON.stringify({ loginTime: new Date().toISOString() }),
        ipAddress,
        userAgent,
      },
    });

    return {
      user,
      accessToken,
      refreshToken,
    };
  }

  async refresh(refreshToken: string) {
    try {
      const payload = this.jwtService.verify<JwtPayload>(refreshToken, {
        secret: requireEnv('JWT_REFRESH_SECRET'),
      });

      const userId = BigInt(payload.sub);
      const tenantId = BigInt(payload.tenantId);

      const user = await this.prisma.user.findFirst({
        where: {
          id: userId,
          tenantId,
          status: 'active',
        },
        include: {
          role: {
            select: {
              id: true,
              name: true,
              permissions: true,
            },
          },
        },
      });

      if (!user) {
        throw new UnauthorizedException('User not found or inactive');
      }

      const authUser: AuthUser = {
        id: user.id,
        tenantId: user.tenantId,
        roleId: user.roleId,
        name: user.name,
        email: user.email,
        phone: user.phone,
        status: user.status,
        role: user.role
          ? {
              id: user.role.id,
              name: user.role.name,
              permissions: user.role.permissions,
            }
          : null,
      };

      const newPayload: JwtPayload = {
        sub: authUser.id.toString(),
        email: authUser.email,
        tenantId: authUser.tenantId.toString(),
      };

      const newAccessToken = this.jwtService.sign(newPayload, {
        secret: requireEnv('JWT_SECRET'),
        expiresIn: (process.env.JWT_ACCESS_EXPIRATION ??
          '15m') as ms.StringValue,
      });

      const newRefreshToken = this.jwtService.sign(newPayload, {
        secret: requireEnv('JWT_REFRESH_SECRET'),
        expiresIn: (process.env.JWT_REFRESH_EXPIRATION ??
          '7d') as ms.StringValue,
      });

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      };
    } catch {
      throw new UnauthorizedException({
        message: 'Invalid or expired refresh token',
        code: ErrorCodes.AUTH_TOKEN_EXPIRED,
      });
    }
  }

  async logout(user: AuthUser, ipAddress?: string, userAgent?: string) {
    // Write audit log for logout event
    await this.prisma.auditLog.create({
      data: {
        tenantId: user.tenantId,
        userId: user.id,
        entityType: 'User',
        entityId: user.id,
        action: 'logout',
        newValues: JSON.stringify({ logoutTime: new Date().toISOString() }),
        ipAddress,
        userAgent,
      },
    });

    return { message: 'Logged out successfully' };
  }

  async hashPassword(password: string): Promise<string> {
    if (!password || password.length < 6) {
      throw new BadRequestException(
        'Password must be at least 6 characters long',
      );
    }
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  /** Self-service password change: verifies the current password first. */
  async changePassword(
    userId: bigint,
    currentPassword: string,
    newPassword: string,
  ): Promise<{ message: string }> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Current password is incorrect');
    }
    const passwordHash = await this.hashPassword(newPassword);
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash, updatedAt: new Date() },
    });
    return { message: 'Password changed successfully' };
  }

  /** Self-service profile update (name / email / phone). */
  async updateProfile(
    userId: bigint,
    data: { name?: string; email?: string; phone?: string },
  ): Promise<{
    id: string;
    name: string;
    email: string;
    phone: string | null;
  }> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    if (data.email && data.email !== user.email) {
      const existing = await this.prisma.user.findFirst({
        where: {
          tenantId: user.tenantId,
          email: data.email,
          id: { not: userId },
        },
      });
      if (existing) {
        throw new BadRequestException('Email is already in use');
      }
    }
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(data.name ? { name: data.name } : {}),
        ...(data.email ? { email: data.email } : {}),
        ...(data.phone !== undefined ? { phone: data.phone } : {}),
        updatedAt: new Date(),
      },
    });
    return {
      id: updated.id.toString(),
      name: updated.name,
      email: updated.email,
      phone: updated.phone,
    };
  }
}
