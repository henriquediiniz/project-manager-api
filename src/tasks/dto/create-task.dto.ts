import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayUnique,
  IsArray,
  IsEnum,
  IsInt,
  IsMongoId,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { IsDateInput, IsOmittable, Trim } from '../../common/decorators.js';
import { TaskPriority } from '../enums/task-priority.enum.js';
import { TaskStatus } from '../enums/task-status.enum.js';

export class CreateTaskDto {
  @ApiProperty({ example: 'Task 3', maxLength: 150 })
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  title: string;

  @ApiProperty({ example: 'Criar a API', maxLength: 5000 })
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  description: string;

  @ApiPropertyOptional({
    enum: TaskStatus,
    enumName: 'TaskStatus',
    default: TaskStatus.TODO,
  })
  @IsOmittable()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @ApiProperty({ enum: TaskPriority, enumName: 'TaskPriority' })
  @IsEnum(TaskPriority)
  priority: TaskPriority;

  @ApiPropertyOptional({
    type: 'integer',
    minimum: 0,
    maximum: 100,
    default: 0,
  })
  @IsOmittable()
  @IsInt()
  @Min(0)
  @Max(100)
  progress?: number;

  @ApiProperty({
    description: 'Id do usuário que criou a tarefa',
    example: '64b7f0c2a1d3e4f5a6b7c8d9',
  })
  @IsMongoId()
  createdBy: string;

  @ApiPropertyOptional({
    type: [String],
    description: 'Ids dos usuários participantes',
    example: ['64b7f0c2a1d3e4f5a6b7c8d9'],
  })
  @IsOmittable()
  @IsArray()
  @IsMongoId({ each: true })
  @ArrayUnique((id) => String(id).toLowerCase())
  participants?: string[];

  @ApiProperty({ example: '2026-12-01' })
  @IsDateInput()
  startDate: string;

  @ApiProperty({ example: '2026-12-10T18:00:00Z' })
  @IsDateInput()
  endDate: string;
}
