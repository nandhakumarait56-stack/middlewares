import { Body, Controller, Get, Put, Delete, UseGuards, Post } from '@nestjs/common';
import { UserService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/strategies/jwt-auth.guard';
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Role } from './schema/user.schema';
import { RolesGuard } from '../auth/guards/roles.guards';
import { Roles } from './decorators/jwt-user-decorators';

interface JwtUser { 
  username: string; 
  roles: Role; 
}

// Custom decorator to get user from request
export const GetUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): JwtUser => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('register')
  async register(@Body() createUserDto: CreateUserDto) {
    return this.userService.register(createUserDto);
  }

  // Protected route, returns own profile for regular users, all users for admin
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async getProfile(@GetUser() user: JwtUser) {
    if (user.roles === Role.ADMIN) {
      return this.userService.getAllUsers(); // Admin sees all users
    }
    return this.userService.getUserByUsername(user.username); // Regular user sees only self
  }

  @UseGuards(JwtAuthGuard)
  @Put('update')
  async update(@GetUser() user: JwtUser, @Body() updateData: UpdateUserDto) {
    return this.userService.updateByUsername(user.username, updateData);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('delete')
  async delete(@GetUser() user: JwtUser) {
    return this.userService.deleteByUsername(user.username);
  }

  // Admin-only route to fetch all users
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get('all-users')
  async getAllUsers() {
    return this.userService.getAllUsers();
  }
}
