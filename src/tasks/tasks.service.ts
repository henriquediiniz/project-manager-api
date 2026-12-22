import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, type Types, type UpdateQuery } from 'mongoose';
import { UsersService } from '../users/users.service.js';
import type { CreateTaskDto } from './dto/create-task.dto.js';
import type { UpdateTaskDto } from './dto/update-task.dto.js';
import type { TaskStatus } from './enums/task-status.enum.js';
import { Task, type TaskDocument } from './schemas/task.schema.js';

const USER_FIELDS = ['createdBy', 'participants'];

@Injectable()
export class TasksService {
  constructor(
    @InjectModel(Task.name) private readonly taskModel: Model<Task>,
    private readonly usersService: UsersService,
  ) {}

  async create(dto: CreateTaskDto): Promise<TaskDocument> {
    this.assertDateOrder(dto.startDate, dto.endDate);
    await this.usersService.assertAllExist([
      dto.createdBy,
      ...(dto.participants ?? []),
    ]);
    const { _id } = await new this.taskModel(dto).save();
    return this.findOne(_id);
  }

  findAll(): Promise<TaskDocument[]> {
    return this.taskModel.find().sort({ _id: 1 }).populate(USER_FIELDS).exec();
  }

  async findOne(id: Types.ObjectId): Promise<TaskDocument> {
    const task = await this.taskModel.findById(id).populate(USER_FIELDS).exec();
    return this.orNotFound(task, id);
  }

  async update(id: Types.ObjectId, dto: UpdateTaskDto): Promise<TaskDocument> {
    const current = await this.findOne(id);
    this.assertDateOrder(
      dto.startDate ?? current.startDate,
      dto.endDate ?? current.endDate,
    );
    if (dto.participants) {
      await this.usersService.assertAllExist(dto.participants);
    }
    return this.applyUpdate(id, { $set: dto });
  }

  updateStatus(id: Types.ObjectId, status: TaskStatus): Promise<TaskDocument> {
    return this.applyUpdate(id, { $set: { status } });
  }

  updateProgress(id: Types.ObjectId, progress: number): Promise<TaskDocument> {
    return this.applyUpdate(id, { $set: { progress } });
  }

  async addParticipants(
    id: Types.ObjectId,
    userIds: string[],
  ): Promise<TaskDocument> {
    await this.usersService.assertAllExist(userIds);
    return this.applyUpdate(id, {
      $addToSet: { participants: { $each: userIds } },
    });
  }

  async remove(id: Types.ObjectId): Promise<void> {
    this.orNotFound(await this.taskModel.findByIdAndDelete(id).exec(), id);
  }

  private async applyUpdate(
    id: Types.ObjectId,
    update: UpdateQuery<Task>,
  ): Promise<TaskDocument> {
    const task = await this.taskModel
      .findByIdAndUpdate(id, update, {
        returnDocument: 'after',
        runValidators: true,
      })
      .populate(USER_FIELDS)
      .exec();
    return this.orNotFound(task, id);
  }

  private assertDateOrder(start: string | Date, end: string | Date): void {
    if (new Date(end) < new Date(start)) {
      throw new BadRequestException('endDate must not be before startDate');
    }
  }

  private orNotFound(
    task: TaskDocument | null,
    id: Types.ObjectId,
  ): TaskDocument {
    if (!task) throw new NotFoundException(`Task not found: ${String(id)}`);
    return task;
  }
}
