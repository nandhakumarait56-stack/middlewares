import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schema/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { HashService } from './hash.service';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private readonly hashService: HashService
  ) {}

  async register(createUserDto: CreateUserDto): Promise<{ message: string; user: User }> {
    try {
      const hashedPassword = await this.hashService.hashPassword(createUserDto.password);
      const user = new this.userModel({ ...createUserDto, password: hashedPassword });
      await user.save();
      return { message: 'User registered successfully', user };
    } catch (error) {
      throw new BadRequestException(error.message || 'Registration failed');
    }
  }

  async getUserByUsername(username: string): Promise<{ message: string; user: UserDocument }> {
    const user = await this.userModel.findOne({ username }).exec();
    if (!user) throw new NotFoundException('User not found');
    return { message: 'User fetched successfully', user };
  }

  async getAllUsers(): Promise<{ message: string; users: UserDocument[] }> {
    const users = await this.userModel.find().exec();
    return { message: 'All users fetched successfully', users };
  }

  async updateByUsername(username: string, updateData: Partial<User>): Promise<{ message: string }> {
    const updatedUser = await this.userModel.findOneAndUpdate({ username }, updateData, { new: true });
    if (!updatedUser) throw new NotFoundException('User not found');
    return { message: 'User updated successfully' };
  }

  async deleteByUsername(username: string): Promise<{ message: string }> {
    const deletedUser = await this.userModel.findOneAndDelete({ username });
    if (!deletedUser) throw new NotFoundException('User not found');
    return { message: 'User deleted successfully' };
  }
}
