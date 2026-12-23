import { WeightedItem } from "@/core/types.js";
import { SeededRandom } from "@/noise/SeededRandom.js";

interface DistributionItem<T> {
  cumulativeProbability: number;
  value: T;
}

export class WeightedDistribution<T> {
  distribution: DistributionItem<T>[]

  constructor(items: WeightedItem<T>[]) {
    if (items.length <= 0) {
      throw new Error(
        `Distribution must have at least one item: ${JSON.stringify(items)}`
      );
    }

    const values = new Set();
    let totalWeight = 0;

    for (const item of items) {
      const value = item.value;

      if (values.has(value)) {
        throw new Error(`Values must be unique: ${JSON.stringify(items)}`);
      }

      values.add(value);

      const weight = item.weight;

      if (!Number.isFinite(weight) || weight <= 0) {
        throw new Error(`Weights must be finite and positive: ${JSON.stringify(items)}`);
      }

      totalWeight += weight;
    }

    if (!Number.isFinite(totalWeight)) {
      throw new Error("Total weight must be finite");
    }

    let cumulativeProbability = 0;

    this.distribution = items.map(item => {
      const { weight, value } = item;

      const nextProbability = cumulativeProbability + weight / totalWeight;
      if (nextProbability <= cumulativeProbability) {
        throw new Error("A weight is too small to represent in the cumulative distribution");
      }
      cumulativeProbability = nextProbability;

      return { cumulativeProbability, value };
    });
  }

  sample(random: SeededRandom): T {
    const randomValue = random.next();
    if (!Number.isFinite(randomValue) || randomValue < 0 || randomValue >= 1) {
      throw new RangeError("Random value must be finite and in [0, 1)");
    }

    for (const item of this.distribution) {
      if (randomValue < item.cumulativeProbability) {
        return item.value;
      }
    }

    const fallback = this.distribution[this.distribution.length - 1]!;
    return fallback.value;
  }
}