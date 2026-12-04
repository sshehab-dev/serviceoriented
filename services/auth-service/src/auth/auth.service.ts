import {
  ConflictException,
  Injectable,
  Logger,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcryptjs';
import { Model } from 'mongoose';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class AuthService implements OnModuleInit {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly jwtService: JwtService,
  ) {}

  async onModuleInit() {
    await this.seedDemoUsers();
  }

  private async seedDemoUsers() {
    const demoAccounts = [
      {
        fullName: 'Demo Customer',
        email: 'customer@novacart.dev',
        password: 'Customer123!',
        role: 'customer' as const,
      },
      {
        fullName: 'Operations Admin',
        email: 'admin@novacart.dev',
        password: 'Admin123!',
        role: 'admin' as const,
      },
    ];

    for (const acc of demoAccounts) {
      const exists = await this.userModel.findOne({ email: acc.email }).lean();
      if (!exists) {
        const passwordHash = await bcrypt.hash(acc.password, 10);
        await this.userModel.create({
          fullName: acc.fullName,
          email: acc.email,
          passwordHash,
          role: acc.role,
        });
        this.logger.log(`Seeded demo account: ${acc.email} (${acc.role})`);
      }
    }
  }

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase().trim();
    const existing = await this.userModel.findOne({ email }).lean();
    if (existing) {
      throw new ConflictException('Email is already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const created = await this.userModel.create({
      fullName: dto.fullName.trim(),
      email,
      passwordHash,
      role: dto.role || 'customer',
    });

    const user = this.sanitizeUser(created);
    const accessToken = await this.signToken(user);
    return { user, accessToken };
  }

  async login(dto: LoginDto) {
    const email = dto.email.toLowerCase().trim();
    const userDoc = await this.userModel.findOne({ email });
    if (!userDoc) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const valid = await bcrypt.compare(dto.password, userDoc.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const user = this.sanitizeUser(userDoc);
    const accessToken = await this.signToken(user);
    return { user, accessToken };
  }

  async getProfile(userId: string) {
    const userDoc = await this.userModel.findById(userId).lean();
    if (!userDoc) {
      throw new UnauthorizedException('User no longer exists');
    }
    return {
      id: userDoc._id.toString(),
      fullName: userDoc.fullName,
      email: userDoc.email,
      role: userDoc.role,
    };
  }

  async verifyToken(token: string) {
    const payload = await this.jwtService.verifyAsync(token, {
      secret: process.env.JWT_SECRET || 'novacart_dev_jwt_secret_2026',
    });
    return { valid: true, payload };
  }

  private sanitizeUser(user: UserDocument) {
    return {
      id: user._id.toString(),
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    };
  }

  private async signToken(user: {
    id: string;
    fullName: string;
    email: string;
    role: string;
  }) {
    return this.jwtService.signAsync(
      {
        sub: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
      {
        secret: process.env.JWT_SECRET || 'novacart_dev_jwt_secret_2026',
        expiresIn: '7d',
      },
    );
  }
}
