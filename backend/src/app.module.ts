import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { HealthModule } from './health/health.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { OrganizationsModule } from './organizations/organizations.module';
import { TeamMembersModule } from './team-members/team-members.module';
import { AuditLogsModule } from './audit-logs/audit-logs.module';
import { SettingsModule } from './settings/settings.module';
import { EventTypesModule } from './event-types/event-types.module';
import { QuestionsModule } from './questions/questions.module';
import { AvailabilityModule } from './availability/availability.module';
import { BookingsModule } from './bookings/bookings.module';
import { PublicModule } from './public/public.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    HealthModule,
    DashboardModule,
    OrganizationsModule,
    TeamMembersModule,
    AuditLogsModule,
    SettingsModule,
    EventTypesModule,
    QuestionsModule,
    AvailabilityModule,
    BookingsModule,
    PublicModule,
  ],
})
export class AppModule {}
