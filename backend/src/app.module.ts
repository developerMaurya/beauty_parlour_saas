import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import configuration from './config/configuration';
import { PrismaModule } from './database/prisma.module';
import { InfrastructureModule } from './common/infrastructure.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { TenantResolverMiddleware } from './common/middleware/tenant-resolver.middleware';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesPermissionsGuard } from './guards/roles-permissions.guard';
import { AuthModule } from './modules/auth/auth.module';
import { PlatformModule } from './modules/platform/platform.module';
import { SuperAdminModule } from './modules/superadmin/superadmin.module';
import { PublicGuestModule } from './modules/public/public-guest.module';
import { AdminModule } from './modules/admin/admin.module';
import { StaffModule } from './modules/staff/staff.module';
import { StudentModule } from './modules/student/student.module';
import { CustomerModule } from './modules/customer/customer.module';
import { VerticalsModule } from './modules/verticals/verticals.module';
import { RealtimeModule } from './modules/realtime/realtime.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: ['.env', '.env.local'],
    }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: () => [
        {
          ttl: parseInt(process.env.RATE_LIMIT_TTL_MS || '900000', 10),
          limit: parseInt(process.env.RATE_LIMIT_MAX || '500', 10),
        },
      ],
    }),
    PrismaModule,
    InfrastructureModule,
    RealtimeModule,
    AuthModule,
    PlatformModule,
    SuperAdminModule,
    PublicGuestModule,
    AdminModule,
    StaffModule,
    StudentModule,
    CustomerModule,
    VerticalsModule,
  ],
  providers: [
    { provide: APP_FILTER, useClass: HttpExceptionFilter },
    { provide: APP_INTERCEPTOR, useClass: ResponseInterceptor },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesPermissionsGuard },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(TenantResolverMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}

