import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  DEFAULT_USD_INR_EFFECTIVE_RATE,
  type LengthUnit,
  type SupportedCurrency,
} from "@/lib/domain/orderPricing";

interface PreferencesState {
  currency: SupportedCurrency;
  lengthUnit: LengthUnit;
  effectiveInrPerUsd: number;
  setCurrency: (currency: SupportedCurrency) => void;
  setLengthUnit: (unit: LengthUnit) => void;
  setEffectiveInrPerUsd: (rate: number) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      currency: "INR",
      lengthUnit: "m",
      effectiveInrPerUsd: DEFAULT_USD_INR_EFFECTIVE_RATE,
      setCurrency: (currency) => set({ currency }),
      setLengthUnit: (lengthUnit) => set({ lengthUnit }),
      setEffectiveInrPerUsd: (rate) => {
        if (rate > 0) set({ effectiveInrPerUsd: rate });
      },
    }),
    {
      name: "fabriclicious-preferences-v2",
    }
  )
);
