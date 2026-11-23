import { Body, Controller, HttpCode, HttpException, HttpStatus, Post, Req } from '@nestjs/common';
import type { Request } from 'express';
import { AiService, RecipeRequest, TranslateRequest } from './ai.service';
import { Public } from '../common/auth.guard';
import { AdminService } from '../common/admin.service';
import { AttemptLimiter, clientIp, tooManyAttempts } from '../common/attempt-limiter';
import { Viewer, ViewerInfo } from '../common/viewer.decorator';
import { BillingService } from '../billing/billing.service';

const HOUR = 60 * 60 * 1000;
/** Recipe ideas per signed-in person: a ceiling for everyone, Premium included. */
const suggestions = new AttemptLimiter(20, HOUR);
/** Translation batches that need the model, per visitor IP. */
const translations = new AttemptLimiter(60, HOUR);

/**
 * POST /api/ai/recipe-suggest - signed-in only (it costs money per call).
 *
 * Free accounts get FREE_AI_RECIPES_PER_DAY ideas in any 24 hours (default 3);
 * Premium members and moderators get the hourly ceiling only. The daily count
 * is kept in memory, so a server restart gives everyone a fresh allowance.
 */
@Controller('ai')
export class AiController {
  private readonly freeDaily: AttemptLimiter;

  constructor(
    private readonly ai: AiService,
    private readonly billing: BillingService,
    private readonly admins: AdminService,
  ) {
    this.freeDaily = new AttemptLimiter(billing.freeRecipesPerDay, 24 * HOUR);
  }

  @Post('recipe-suggest')
  @HttpCode(200)
  suggest(@Viewer() viewer: ViewerInfo, @Body() body: RecipeRequest) {
    const key = `user:${viewer.key}`;
    if (suggestions.blocked(key)) throw tooManyAttempts();
    const unlimited = this.billing.isPremium(viewer.key) || this.admins.isAdmin(viewer);
    if (!unlimited) {
      if (this.freeDaily.blocked(key)) {
        const n = this.billing.freeRecipesPerDay;
        throw new HttpException(
          {
            statusCode: HttpStatus.PAYMENT_REQUIRED,
            code: 'premium_required',
            message: `You have used your ${n} free recipe ideas for today. Premium members get unlimited ideas.`,
          },
          HttpStatus.PAYMENT_REQUIRED,
        );
      }
      this.freeDaily.record(key);
    }
    suggestions.record(key);
    return this.ai.suggestRecipe(body || {});
  }
}

/**
 * Translation sits at /api/translate rather than /api/ai/translate.
 *
 * That is where the web client has always called it, and the point of this
 * migration was that no client had to change. An empty @Controller() puts the
 * route directly under the global /api prefix. Public, because the sign-in
 * page is translated too; stored translations are free, and only batches that
 * need the model count towards the per-IP limit.
 */
@Public()
@Controller()
export class TranslateController {
  constructor(private readonly ai: AiService) {}

  @Post('translate')
  @HttpCode(200)
  translate(@Req() req: Request, @Body() body: TranslateRequest) {
    const ip = clientIp(req);
    return this.ai.translate(body || {}, () => {
      if (translations.blocked(ip)) return false;
      translations.record(ip);
      return true;
    });
  }
}
