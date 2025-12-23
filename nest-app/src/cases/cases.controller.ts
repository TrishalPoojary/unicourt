import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  ForbiddenException,
} from '@nestjs/common';
import { CasesService } from './cases.service';
import { CreateCaseDto } from './dto/create-case.dto';
import { UpdateCaseDto } from './dto/update-case.dto';
import { QueryCaseDto } from './dto/query-case.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('cases')
@UseGuards(JwtAuthGuard)
export class CasesController {
  constructor(private readonly casesService: CasesService) {}

  @Post()
  create(@Body() createCaseDto: CreateCaseDto, @Request() req) {
    const userId = req.user.userId;
    return this.casesService.create({ ...createCaseDto, createdBy: userId });
  }

  @Get()
  findAll(@Query() query: QueryCaseDto) {
    return this.casesService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.casesService.findOne(+id);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateCaseDto: UpdateCaseDto,
    @Request() req,
  ) {
    const caseToUpdate = await this.casesService.findOne(+id);
    const userId = req.user.userId;
    const userRole = req.user.role;

    if (userRole !== 'admin' && caseToUpdate.createdBy !== userId) {
      throw new ForbiddenException('You can only edit cases created by you');
    }

    return this.casesService.update(+id, updateCaseDto);
  }
}
