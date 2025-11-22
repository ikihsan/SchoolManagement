import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';
import { DbService } from './db/db.service';
import { ConfigModule } from '@nestjs/config';
@Module({
  imports: [UserModule, ConfigModule.forRoot(
    {isGlobal: true, 
    envFilePath: '.env'}
  )],
  controllers: [AppController],
  providers: [AppService, DbService],
})
export class AppModule {}
