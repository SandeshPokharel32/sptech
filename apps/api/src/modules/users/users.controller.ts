import { Controller, Get, NotFoundException, UseGuards } from '@nestjs/common';
import type { AuthUser } from '@gadgethub/shared';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PrismaService } from '../../prisma/prisma.service';

@Controller('users')
export class UsersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async me(@CurrentUser() user: JwtUser): Promise<AuthUser> {
    const found = await this.prisma.user.findUnique({
      where: { id: user.id },
      select: { id: true, email: true, name: true, role: true },
    });
    if (!found) throw new NotFoundException('User not found');
    return found as AuthUser;
  }
}
