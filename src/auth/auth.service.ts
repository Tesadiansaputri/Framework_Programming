import {
  Injectable,
  ConflictException,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { User } from '../users/entities/user.entity.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { PasswordRecoveryDto } from './dto/password-recory.dto.js';
import { ForgetPasswordDto } from './dto/forget-password.dto.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async register(registerDto: RegisterDto) {
    if (registerDto.password !== registerDto.confirmPassword) {
      throw new BadRequestException('Konfirmasi password tidak cocok');
    }

    const existingUser = await this.userRepository.findOne({
      where: { email: registerDto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const hashedPassword = await bcrypt.hash(
      registerDto.password,
      10,
    );

    const newUser = this.userRepository.create({
      nama: registerDto.nama,
      email: registerDto.email,
      iphone: registerDto.iphone,
      alamat: registerDto.alamat,
      password: hashedPassword,
    });

    const savedUser = await this.userRepository.save(newUser);

    const { password, ...result } = savedUser;

    return {
      message: 'Registrasi berhasil',
      data: result,
    };
  }

  async login(loginDto: LoginDto) {
    const user = await this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.email = :email', { email: loginDto.email })
      .getOne();

    if (!user) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const passwordMatch = await bcrypt.compare(
      loginDto.password,
      user.password,
    );

    if (!passwordMatch) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const { password, ...result } = user;

    return {
      message: 'Login berhasil',
      data: result,
    };
  }

  async forgotPassword(forgetPasswordDto: ForgetPasswordDto) {
    return `Forgot password endpoint for ${forgetPasswordDto.email}`;
  }

  async passwordRecovery(passwordRecoveryDto: PasswordRecoveryDto) {
    return `Password reset successful for ${passwordRecoveryDto.email}`;
  }
}