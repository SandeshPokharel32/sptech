import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { AuthResponse, LoginInput, RegisterInput } from '@gadgethub/shared';
import { compare, hash } from 'bcryptjs';
import { PrismaService } from '../../prisma/prisma.service';

const BCRYPT_ROUNDS = 10;

/** Parse TTL strings like "15m", "12h", "7d" into milliseconds. */
export function ttlToMs(ttl: string): number {
  const match = /^(\d+)([smhd])$/.exec(ttl);
  if (!match) return 7 * 24 * 60 * 60 * 1000;
  const value = Number(match[1]);
  const unit = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 }[match[2] as 's' | 'm' | 'h' | 'd'];
  return value * unit;
}

interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  get refreshTtlMs(): number {
    return ttlToMs(this.config.get('JWT_REFRESH_TTL') ?? '7d');
  }

  async register(input: RegisterInput): Promise<AuthResponse & { refreshToken: string }> {
    const existing = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (existing) throw new ConflictException('An account with this email already exists');

    const user = await this.prisma.user.create({
      data: {
        email: input.email,
        name: input.name,
        passwordHash: await hash(input.password, BCRYPT_ROUNDS),
      },
    });
    return this.issueTokens(user.id, user.email, user.name, user.role);
  }

  async login(input: LoginInput): Promise<AuthResponse & { refreshToken: string }> {
    const user = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (!user || !(await compare(input.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return this.issueTokens(user.id, user.email, user.name, user.role);
  }

  /** Rotate tokens given a valid refresh token (from the httpOnly cookie). */
  async refresh(refreshToken: string | undefined): Promise<AuthResponse & { refreshToken: string }> {
    if (!refreshToken) throw new UnauthorizedException('Missing refresh token');

    let payload: { sub: string };
    try {
      payload = await this.jwt.verifyAsync(refreshToken, {
        secret: this.config.getOrThrow('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user?.refreshToken || !(await compare(refreshToken, user.refreshToken))) {
      throw new UnauthorizedException('Refresh token revoked');
    }
    return this.issueTokens(user.id, user.email, user.name, user.role);
  }

  async logout(userId: string): Promise<void> {
    await this.prisma.user.update({ where: { id: userId }, data: { refreshToken: null } });
  }

  private async issueTokens(
    id: string,
    email: string,
    name: string,
    role: 'CUSTOMER' | 'ADMIN',
  ): Promise<AuthResponse & { refreshToken: string }> {
    const payload = { sub: id, email, role };
    const { accessToken, refreshToken } = await this.signPair(payload);

    // Store only a hash of the refresh token so a DB leak can't impersonate users.
    await this.prisma.user.update({
      where: { id },
      data: { refreshToken: await hash(refreshToken, BCRYPT_ROUNDS) },
    });

    return { user: { id, email, name, role }, accessToken, refreshToken };
  }

  private async signPair(payload: { sub: string; email: string; role: string }): Promise<TokenPair> {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(payload, {
        secret: this.config.getOrThrow('JWT_ACCESS_SECRET'),
        expiresIn: this.config.get('JWT_ACCESS_TTL') ?? '15m',
      }),
      this.jwt.signAsync(payload, {
        secret: this.config.getOrThrow('JWT_REFRESH_SECRET'),
        expiresIn: this.config.get('JWT_REFRESH_TTL') ?? '7d',
      }),
    ]);
    return { accessToken, refreshToken };
  }
}
