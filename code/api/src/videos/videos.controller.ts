import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Res,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import type { Response } from 'express';
import { extname, join } from 'path';
import { VideosService } from './videos.service';
import { CreateVideoDto, UpdateVideoDto, BatchCreateDto, BatchUpdateDto } from './dto/video.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('videos')
@UseGuards(JwtAuthGuard)
export class VideosController {
  constructor(private readonly videosService: VideosService) {}

  @Post()
  create(
    @CurrentUser() user: { id: string },
    @Body() dto: CreateVideoDto,
  ) {
    return this.videosService.create(user.id, dto);
  }

  @Post('batch')
  batchCreate(
    @CurrentUser() user: { id: string },
    @Body() dto: BatchCreateDto,
  ) {
    return this.videosService.batchCreate(user.id, dto);
  }

  @Patch('batch')
  batchUpdate(
    @CurrentUser() user: { id: string },
    @Body() dto: BatchUpdateDto,
  ) {
    return this.videosService.batchUpdate(user.id, dto);
  }

  @Get()
  findAll(@CurrentUser() user: { id: string }) {
    return this.videosService.findAll(user.id);
  }

  @Get(':id')
  findOne(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
  ) {
    return this.videosService.findOne(id, user.id);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
    @Body() dto: UpdateVideoDto,
  ) {
    return this.videosService.update(id, user.id, dto);
  }

  @Delete(':id')
  remove(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
  ) {
    return this.videosService.remove(id, user.id);
  }

  @Post(':id/upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (_req: unknown, file: { originalname: string }, cb: (error: Error | null, filename: string) => void) => {
          const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          cb(null, `${unique}${extname(file.originalname)}`);
        },
      }),
      limits: { fileSize: 500 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        if (!file.mimetype.startsWith('video/')) {
          cb(new Error('Only video files are allowed'), false);
          return;
        }
        cb(null, true);
      },
    }),
  )
  uploadFile(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.videosService.uploadFile(id, user.id, file);
  }

  @Get(':id/file')
  async serveFile(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
    @Res() res: Response,
  ) {
    const video = await this.videosService.findOne(id, user.id);
    if (!video.filePath) {
      res.status(404).json({ error: 'File not found' });
      return;
    }
    res.sendFile(join(process.cwd(), video.filePath));
  }
}
