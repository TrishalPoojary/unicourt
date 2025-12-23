import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Headers,
} from '@nestjs/common';
import { KbService } from './kb.service';
import { CreateKbDto } from './dto/create-kb.dto';
import { UpdateKbDto } from './dto/update-kb.dto';
import { QueryKbDto } from './dto/query-kb.dto';
import { LinkKbCaseDto } from './dto/link-kb-case.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('knowledge-base')
@UseGuards(JwtAuthGuard)
export class KbController {
  constructor(private readonly kbService: KbService) {}

  @Post()
  create(
    @Body() createKbDto: CreateKbDto,
    @Headers('x-user-id') userId: string,
  ) {
    const createdBy = userId ? parseInt(userId, 10) : 1;
    return this.kbService.create({ ...createKbDto, createdBy });
  }

  @Get()
  findAll(@Query() query: QueryKbDto) {
    return this.kbService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.kbService.findOne(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateKbDto: UpdateKbDto) {
    return this.kbService.update(id, updateKbDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.kbService.remove(id);
  }

  @Post('link-to-case')
  linkToCase(@Body() linkDto: LinkKbCaseDto) {
    return this.kbService.linkToCase(linkDto);
  }

  @Get('case/:caseId')
  getLinkedKbForCase(@Param('caseId') caseId: string) {
    return this.kbService.getLinkedKbForCase(+caseId);
  }

  @Delete(':kbId/case/:caseId')
  unlinkFromCase(
    @Param('kbId') kbId: string,
    @Param('caseId') caseId: string,
  ): Promise<void> {
    return this.kbService.unlinkFromCase(kbId, +caseId);
  }
}
