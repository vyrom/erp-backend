import { MetalType, MetalPurity } from '../model/inventory-item.model';

export interface PricingService {
  /**
   * Calculates the current value of the metal content based on live market rates.
   */
  calculateMetalPrice(
    type: MetalType,
    purity: MetalPurity,
    weightGrams: number,
  ): Promise<number>;

  /**
   * Get current spot price per gram for a metal.
   */
  getSpotPricePerGram(type: MetalType): Promise<number>;
}
