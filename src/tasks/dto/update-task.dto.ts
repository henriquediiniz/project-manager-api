import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateTaskDto } from './create-task.dto.js';

// O criador não muda. Os demais campos podem ser omitidos, mas `null` é validado.
export class UpdateTaskDto extends PartialType(
  OmitType(CreateTaskDto, ['createdBy'] as const),
  { skipNullProperties: false },
) {}
