import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { LicenseService } from './license.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('license')
export class LicenseController {
  constructor(private readonly licenseService: LicenseService) {}

  /** Public: Activate a license key on a machine */
  @Post('activate')
  activate(@Body() body: { key: string; hwid: string }) {
    return this.licenseService.activate(body.key, body.hwid);
  }

  /** Public: Verify a license token (called on every launcher start) */
  @Post('verify')
  verify(@Body() body: { key: string; hwid: string; token: string }) {
    return this.licenseService.verify(body.key, body.hwid, body.token);
  }

  /** Public: Deactivate (remove) a license from a machine */
  @Post('deactivate')
  deactivate(@Body() body: { key: string; hwid: string }) {
    return this.licenseService.deactivate(body.key, body.hwid);
  }

  /** Admin: List all license keys */
  @UseGuards(JwtAuthGuard)
  @Get('admin/list')
  listLicenses() {
    return this.licenseService.listLicenses();
  }

  /** Admin: Create a new license key */
  @UseGuards(JwtAuthGuard)
  @Post('admin/create')
  createLicense(@Body() body: {
    customerName: string;
    customerEmail: string;
    plan: string;
    maxActivations?: number;
    expiresAt?: string | null;
    notes?: string;
  }) {
    return this.licenseService.createLicense({
      ...body,
      expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
    });
  }

  /** Admin: Revoke a license */
  @UseGuards(JwtAuthGuard)
  @Post('admin/revoke/:key')
  revokeLicense(@Param('key') key: string) {
    return this.licenseService.revokeLicense(key);
  }
}
