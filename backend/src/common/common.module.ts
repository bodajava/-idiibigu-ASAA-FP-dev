import { Global, Module } from '@nestjs/common';
import { AuditService } from './services/audit.service';
import { TenantService } from './services/tenant.service';
import { FiscalLockService } from './services/fiscal-lock.service';

@Global()
@Module({
  providers: [AuditService, TenantService, FiscalLockService],
  exports: [AuditService, TenantService, FiscalLockService],
})
export class CommonModule {}
