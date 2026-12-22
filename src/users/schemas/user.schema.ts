import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty } from '@nestjs/swagger';
import type { HydratedDocument } from 'mongoose';
import { toJSON } from '../../common/to-json.js';

@Schema({ timestamps: true, toJSON })
export class User {
  @ApiProperty({ example: '64b7f0c2a1d3e4f5a6b7c8d9' })
  id: string;

  @ApiProperty({ example: 'John' })
  @Prop({ type: String, required: true })
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @Prop({ type: String, required: true })
  lastName: string;

  @ApiProperty({ example: 'john.doe@example.com' })
  @Prop({ type: String, required: true, unique: true })
  email: string;

  @ApiProperty({
    type: String,
    nullable: true,
    example: 'https://example.com/john.png',
  })
  @Prop({ type: String, default: null })
  photoUrl: string | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export type UserDocument = HydratedDocument<User>;
export const UserSchema = SchemaFactory.createForClass(User);
