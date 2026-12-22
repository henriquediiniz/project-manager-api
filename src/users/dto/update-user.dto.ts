import { PartialType } from '@nestjs/swagger';
import { CreateUserDto } from './create-user.dto.js';

// skipNullProperties: false → campos podem ser omitidos, mas `null` é validado.
export class UpdateUserDto extends PartialType(CreateUserDto, {
  skipNullProperties: false,
}) {}
