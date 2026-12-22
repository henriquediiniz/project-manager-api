import {
  ConflictException,
  Injectable,
  NotFoundException,
  type OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, type Types } from 'mongoose';
import type { CreateUserDto } from './dto/create-user.dto.js';
import type { UpdateUserDto } from './dto/update-user.dto.js';
import { User, type UserDocument } from './schemas/user.schema.js';

const DUPLICATE_KEY = 11000;

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
  ) {}

  /** Garante o índice único de e-mail antes de receber requisições. */
  async onModuleInit(): Promise<void> {
    await this.userModel.init();
  }

  async create(dto: CreateUserDto): Promise<UserDocument> {
    try {
      return await this.userModel.create(dto);
    } catch (error) {
      throw this.translateError(error);
    }
  }

  findAll(): Promise<UserDocument[]> {
    return this.userModel.find().sort({ _id: 1 }).exec();
  }

  async findOne(id: Types.ObjectId): Promise<UserDocument> {
    return this.orNotFound(await this.userModel.findById(id).exec(), id);
  }

  async update(id: Types.ObjectId, dto: UpdateUserDto): Promise<UserDocument> {
    try {
      const user = await this.userModel
        .findByIdAndUpdate(id, { $set: dto }, { returnDocument: 'after' })
        .exec();
      return this.orNotFound(user, id);
    } catch (error) {
      throw this.translateError(error);
    }
  }

  /** Lança 404 se algum dos ids não pertencer a um usuário cadastrado. */
  async assertAllExist(ids: string[]): Promise<void> {
    const wanted = [...new Set(ids.map((id) => id.toLowerCase()))];
    const found = await this.userModel
      .find({ _id: { $in: wanted } })
      .select('_id')
      .lean()
      .exec();
    const existing = new Set(found.map((user) => String(user._id)));
    const missing = wanted.filter((id) => !existing.has(id));
    if (missing.length > 0) {
      throw new NotFoundException(`User not found: ${missing.join(', ')}`);
    }
  }

  private orNotFound(
    user: UserDocument | null,
    id: Types.ObjectId,
  ): UserDocument {
    if (!user) throw new NotFoundException(`User not found: ${String(id)}`);
    return user;
  }

  private translateError(error: unknown): unknown {
    const code = (error as { code?: unknown } | null)?.code;
    return code === DUPLICATE_KEY
      ? new ConflictException('Email already in use')
      : error;
  }
}
