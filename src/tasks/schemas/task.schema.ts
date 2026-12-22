import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty } from '@nestjs/swagger';
import { type HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import { toJSON } from '../../common/to-json.js';
import { User } from '../../users/schemas/user.schema.js';
import { TaskPriority } from '../enums/task-priority.enum.js';
import { TaskStatus } from '../enums/task-status.enum.js';

/**
 * `createdBy` e `participants` são gravados como ids de usuários e
 * preenchidos (populate) nas respostas.
 */
@Schema({ timestamps: true, toJSON })
export class Task {
  @ApiProperty({ example: '64b7f0c2a1d3e4f5a6b7c8d9' })
  id: string;

  @ApiProperty({ example: 'Task 3' })
  @Prop({ type: String, required: true })
  title: string;

  @ApiProperty({ example: 'Criar a API' })
  @Prop({ type: String, required: true })
  description: string;

  @ApiProperty({ enum: TaskStatus, enumName: 'TaskStatus' })
  @Prop({ type: String, enum: TaskStatus, default: TaskStatus.TODO })
  status: TaskStatus;

  @ApiProperty({ enum: TaskPriority, enumName: 'TaskPriority' })
  @Prop({ type: String, enum: TaskPriority, required: true })
  priority: TaskPriority;

  @ApiProperty({ minimum: 0, maximum: 100, example: 40 })
  @Prop({ type: Number, min: 0, max: 100, default: 0 })
  progress: number;

  @ApiProperty({ type: User })
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: User.name,
    required: true,
    immutable: true,
  })
  createdBy: User;

  @ApiProperty({ type: [User] })
  @Prop({ type: [{ type: MongooseSchema.Types.ObjectId, ref: User.name }] })
  participants: User[];

  @ApiProperty()
  @Prop({ type: Date, required: true })
  startDate: Date;

  @ApiProperty()
  @Prop({ type: Date, required: true })
  endDate: Date;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export type TaskDocument = HydratedDocument<Task>;
export const TaskSchema = SchemaFactory.createForClass(Task);
