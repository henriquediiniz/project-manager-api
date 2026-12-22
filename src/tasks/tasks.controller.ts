import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Types } from 'mongoose';
import { AddParticipantsDto } from './dto/add-participants.dto.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { UpdateTaskProgressDto } from './dto/update-task-progress.dto.js';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';
import { Task } from './schemas/task.schema.js';
import { TasksService } from './tasks.service.js';

@ApiTags('Tarefas')
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @ApiOperation({ summary: 'Cria uma tarefa' })
  @ApiCreatedResponse({ type: Task })
  @ApiBadRequestResponse({ description: 'Dados inválidos' })
  @ApiNotFoundResponse({ description: 'Criador ou participante inexistente' })
  create(@Body() dto: CreateTaskDto) {
    return this.tasksService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lista as tarefas' })
  @ApiOkResponse({ type: [Task] })
  findAll() {
    return this.tasksService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consulta uma tarefa' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ type: Task })
  @ApiNotFoundResponse({ description: 'Tarefa inexistente' })
  findOne(@Param('id', ParseObjectIdPipe) id: Types.ObjectId) {
    return this.tasksService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Atualiza uma tarefa',
    description: 'Se enviada, a lista `participants` substitui a atual.',
  })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ type: Task })
  @ApiBadRequestResponse({ description: 'Dados inválidos' })
  @ApiNotFoundResponse({ description: 'Tarefa ou participante inexistente' })
  update(
    @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
    @Body() dto: UpdateTaskDto,
  ) {
    return this.tasksService.update(id, dto);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Move a tarefa para outra coluna' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ type: Task })
  @ApiBadRequestResponse({ description: 'Status inválido' })
  @ApiNotFoundResponse({ description: 'Tarefa inexistente' })
  updateStatus(
    @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
    @Body() dto: UpdateTaskStatusDto,
  ) {
    return this.tasksService.updateStatus(id, dto.status);
  }

  @Patch(':id/progress')
  @ApiOperation({ summary: 'Atualiza o progresso (%) da tarefa' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ type: Task })
  @ApiBadRequestResponse({ description: 'Progresso fora de 0 a 100' })
  @ApiNotFoundResponse({ description: 'Tarefa inexistente' })
  updateProgress(
    @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
    @Body() dto: UpdateTaskProgressDto,
  ) {
    return this.tasksService.updateProgress(id, dto.progress);
  }

  @Post(':id/participants')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Associa um ou mais usuários à tarefa' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ type: Task })
  @ApiBadRequestResponse({ description: 'Dados inválidos' })
  @ApiNotFoundResponse({ description: 'Tarefa ou usuário inexistente' })
  addParticipants(
    @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
    @Body() dto: AddParticipantsDto,
  ) {
    return this.tasksService.addParticipants(id, dto.userIds);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove uma tarefa' })
  @ApiParam({ name: 'id', type: String })
  @ApiNoContentResponse({ description: 'Tarefa removida' })
  @ApiNotFoundResponse({ description: 'Tarefa inexistente' })
  remove(@Param('id', ParseObjectIdPipe) id: Types.ObjectId) {
    return this.tasksService.remove(id);
  }
}
