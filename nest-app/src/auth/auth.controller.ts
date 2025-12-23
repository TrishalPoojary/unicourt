import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto): Promise<{
    token: string;
    user: {
      id: number;
      firstName: string;
      lastName: string;
      role: string;
      email: string;
    };
  }> {
    console.log(loginDto);
    return this.authService.login(loginDto);
  }
}
