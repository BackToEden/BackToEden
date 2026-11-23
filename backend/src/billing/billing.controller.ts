import { Body, Controller, Get, Header, HttpCode, Post, Req } from '@nestjs/common';
import type { Request } from 'express';
import { Public } from '../common/auth.guard';
import { Viewer, ViewerInfo } from '../common/viewer.decorator';
import { BillingService } from './billing.service';

/** Premium membership under /api/billing. See billing.service.ts for the payment flow. */
@Controller('billing')
export class BillingController {
  constructor(private readonly billing: BillingService) {}

  @Get('status')
  status(@Viewer() viewer: ViewerInfo) {
    return this.billing.status(viewer.key);
  }

  /** Returns the form to post to PayFast: { action, fields }. */
  @Post('checkout')
  @HttpCode(200)
  checkout(@Viewer() viewer: ViewerInfo, @Req() req: Request) {
    return this.billing.checkout({ email: viewer.key, name: viewer.name }, req);
  }

  /** Stops the monthly debit. Premium carries on until the paid-up date. */
  @Post('cancel')
  @HttpCode(200)
  async cancel(@Viewer() viewer: ViewerInfo) {
    await this.billing.cancel(viewer.key);
    return this.billing.status(viewer.key);
  }

  /**
   * PayFast's payment notification (ITN). Public, because PayFast calls it;
   * it is trusted only after the checks in BillingService.handleNotification.
   */
  @Public()
  @Post('notify')
  @HttpCode(200)
  @Header('Content-Type', 'text/plain')
  async notify(@Body() body: Record<string, string>) {
    await this.billing.handleNotification(body);
    return 'OK';
  }
}
