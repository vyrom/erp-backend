import { Injectable } from '@nestjs/common';
import { PricingService } from '../pricing.service';
import { MetalType, MetalPurity } from '../../model/inventory-item.model';

@Injectable()
export class PricingServiceImpl implements PricingService {
  // Mock spot prices (per gram)
  private readonly spotPrices: Record<MetalType, number> = {
    [MetalType.GOLD]: 65.0, // ~ $2000/oz
    [MetalType.PLATINUM]: 30.0,
    [MetalType.SILVER]: 0.8,
    [MetalType.PALLADIUM]: 40.0,
  };

  private readonly purityFactors: Record<MetalPurity, number> = {
    [MetalPurity.K24]: 0.999,
    [MetalPurity.K22]: 0.916,
    [MetalPurity.K18]: 0.75,
    [MetalPurity.K14]: 0.585,
    [MetalPurity.PT950]: 0.95,
    [MetalPurity.PT900]: 0.9,
    [MetalPurity.AG925]: 0.925,
  };

  async getSpotPricePerGram(type: MetalType): Promise<number> {
    // In a real app, this would fetch from an external API (GoldAPI, Kitco, etc.)
    return this.spotPrices[type] || 0;
  }

  async calculateMetalPrice(
    type: MetalType,
    purity: MetalPurity,
    weightGrams: number,
  ): Promise<number> {
    const spotPrice = await this.getSpotPricePerGram(type);
    const purityFactor = this.purityFactors[purity] || 0;

    return spotPrice * purityFactor * weightGrams;
  }
}
