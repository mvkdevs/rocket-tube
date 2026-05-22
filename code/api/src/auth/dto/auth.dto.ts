import { IsString, IsNotEmpty } from 'class-validator';

export class GoogleAuthDto {
  @IsString()
  @IsNotEmpty()
  idToken!: string;
}

export class GoogleCodeDto {
  @IsString()
  @IsNotEmpty()
  code!: string;
}

export class AuthResponseDto {
  accessToken!: string;
  user!: {
    id: string;
    email: string;
    name: string;
    picture: string;
  };
}
