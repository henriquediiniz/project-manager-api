import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsMongoId } from 'class-validator';

export class AddParticipantsDto {
  @ApiProperty({ type: [String], example: ['64b7f0c2a1d3e4f5a6b7c8d9'] })
  @IsArray()
  @ArrayNotEmpty()
  @IsMongoId({ each: true })
  userIds: string[];
}
