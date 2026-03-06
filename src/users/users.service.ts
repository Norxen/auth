import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { UserEntity } from './entities/user.entity';

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(
    @InjectRepository(UserEntity)
    private readonly usersRepo: Repository<UserEntity>,
  ) {}

  async onModuleInit() {
    const count = await this.usersRepo.count();
    if (count > 0) {
      return;
    }

    const seedUsers = [
      {
        username: 'john',
        password: 'changeme',
        profile: { firstName: 'John', lastName: 'Doe', bio: null, avatarUrl: null },
      },
      {
        username: 'maria',
        password: 'guess',
        profile: { firstName: 'Maria', lastName: 'Smith', bio: null, avatarUrl: null },
      },
    ];

    const entities = await Promise.all(
      seedUsers.map(async item =>
        this.usersRepo.create({
          username: item.username,
          passwordHash: await bcrypt.hash(item.password, 10),
          profile: item.profile,
        }),
      ),
    );

    await this.usersRepo.save(entities);
  }

  async findOneByUsername(username: string): Promise<UserEntity | null> {
    return this.usersRepo.findOne({ where: { username } });
  }

  async findOneById(id: number): Promise<UserEntity | null> {
    return this.usersRepo.findOne({ where: { id } });
  }
}