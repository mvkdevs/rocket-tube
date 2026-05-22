import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { OAuth2Client } from 'google-auth-library';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { GoogleAuthDto, GoogleCodeDto, AuthResponseDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  private googleClient: OAuth2Client;

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
  ) {
    this.googleClient = new OAuth2Client(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      'postmessage',
    );
  }

  async googleLogin(dto: GoogleAuthDto): Promise<AuthResponseDto> {
    const ticket = await this.googleClient.verifyIdToken({
      idToken: dto.idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload?.email) {
      throw new UnauthorizedException('Invalid Google token');
    }

    return this.upsertUser(payload.sub, payload.email, payload.name, payload.picture);
  }

  async googleLoginWithCode(dto: GoogleCodeDto): Promise<AuthResponseDto> {
    const { tokens } = await this.googleClient.getToken(dto.code);
    if (!tokens.id_token) {
      throw new UnauthorizedException('No ID token in Google response');
    }

    const ticket = await this.googleClient.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload?.email) {
      throw new UnauthorizedException('Invalid Google token');
    }

    return this.upsertUser(payload.sub, payload.email, payload.name, payload.picture);
  }

  private async upsertUser(
    googleId: string,
    email: string,
    name?: string | null,
    picture?: string | null,
  ): Promise<AuthResponseDto> {
    let user = await this.userRepository.findOne({ where: { googleId } });

    if (!user) {
      user = this.userRepository.create({
        googleId,
        email,
      });
      (user as any).name = name ?? null;
      (user as any).picture = picture ?? null;
      user = await this.userRepository.save(user);
    }

    const accessToken = this.jwtService.sign({
      sub: user.id,
      email: user.email,
    });

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name ?? '',
        picture: user.picture ?? '',
      },
    };
  }
}
