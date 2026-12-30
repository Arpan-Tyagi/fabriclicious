import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  B2C_VOLUME_DISCOUNT_PCT,
  B2C_VOLUME_TIER_DM,
  calculateOrderQuote,
  clampRetailCutDm,
  decimetersToMeters,
  metersToDecimeters,
  SWATCH_SINGLE_PAISE,
  type OrderQuote,
  type SupportedCurrency,
} from "@/lib/domain/orderPricing";

export const RETAIL_VOLUME_DISCOUNT_THRESHOLD_METERS =
  B2C_VOLUME_TIER_DM / 10;
export const RETAIL_VOLUME_DISCOUNT_RATE = B2C_VOLUME_DISCOUNT_PCT / 100;

export interface CartItem {
  id: string; // Unique key: productId-cut | productId-swatch | remnant-boltId
  productId: string;
  variantId: string;
  slug?: string;
  title: string;
  colorName: string;
  imageUrl: string;
  isSwatch: boolean;
  isRemnant?: boolean;
  remnantDiscountPct?: number;
  boltId?: string;
  rollCode?: string;
  dyeLot?: string;
  gsm?: number;
  widthCm?: number;
  hsnCode?: string;
  pricePerMeterPaise: number;
  pricePerMeter: number; // INR rupees convenience mirror (pricePerMeterPaise / 100)
  lengthDm: number; // Canonical integer decimeters (1 dm = 0.1m)
  lengthMeters: number; // Mirror (lengthDm / 10)
  maxAvailableDm?: number;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (
    item: Omit<CartItem, "pricePerMeterPaise" | "lengthDm"> & {
      pricePerMeterPaise?: number;
      lengthDm?: number;
    }
  ) => void;
  removeItem: (id: string) => void;
  updateMeterage: (id: string, newMeters: number) => void;
  updateLengthDm: (id: string, newLengthDm: number) => void;
  clearCart: () => void;
  getTotalMeterage: () => number;
  getTotalCutDm: () => number;
  getVolumeDiscountAmount: () => number;
  getCartTotal: () => number;
  getQuote: (opts?: {
    destinationCountry?: string;
    destinationStateCode?: string;
    packagingMode?: "standard_boxed_core" | "couture_open_width_tube";
    availableSwatchCreditPaise?: number;
    currency?: SupportedCurrency;
    effectiveInrPerUsd?: number;
  }) => OrderQuote;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      addItem: (incoming) => {
        const currentItems = get().items;
        const isSwatch = Boolean(incoming.isSwatch);
        const isRemnant = Boolean(incoming.isRemnant);
        const pricePerMeterPaise =
          incoming.pricePerMeterPaise !== undefined
            ? Math.round(incoming.pricePerMeterPaise)
            : isSwatch
              ? SWATCH_SINGLE_PAISE
              : Math.round(incoming.pricePerMeter * 100);

        const rawDm =
          incoming.lengthDm !== undefined
            ? Math.round(incoming.lengthDm)
            : isSwatch
              ? 1
              : metersToDecimeters(incoming.lengthMeters);

        const normalizedDm = isSwatch
          ? 1
          : isRemnant
            ? Math.max(1, rawDm)
            : clampRetailCutDm(rawDm, incoming.maxAvailableDm);

        const normalizedItem: CartItem = {
          ...incoming,
          isSwatch,
          isRemnant,
          pricePerMeterPaise,
          pricePerMeter: pricePerMeterPaise / 100,
          lengthDm: normalizedDm,
          lengthMeters: isSwatch ? 0 : decimetersToMeters(normalizedDm),
        };

        const existingIndex = currentItems.findIndex(
          (i) => i.id === normalizedItem.id
        );

        if (existingIndex > -1) {
          if (isSwatch || isRemnant) {
            // Single swatch per fabric & whole-piece remnant cannot exceed 1 piece
            set({ isOpen: true });
            return;
          }

          const updated = [...currentItems];
          const nextDm = clampRetailCutDm(
            updated[existingIndex].lengthDm + normalizedDm,
            normalizedItem.maxAvailableDm ?? updated[existingIndex].maxAvailableDm
          );
          updated[existingIndex] = {
            ...updated[existingIndex],
            lengthDm: nextDm,
            lengthMeters: decimetersToMeters(nextDm),
            pricePerMeterPaise,
            pricePerMeter: pricePerMeterPaise / 100,
          };
          set({ items: updated, isOpen: true });
        } else {
          set({ items: [...currentItems, normalizedItem], isOpen: true });
        }
      },

      removeItem: (id) => {
        set({ items: get().items.filter((i) => i.id !== id) });
      },

      updateLengthDm: (id, newLengthDm) => {
        const updated = get().items.map((item) => {
          if (item.id !== id || item.isSwatch || item.isRemnant) return item;
          const clampedDm = clampRetailCutDm(newLengthDm, item.maxAvailableDm);
          return {
            ...item,
            lengthDm: clampedDm,
            lengthMeters: decimetersToMeters(clampedDm),
          };
        });
        set({ items: updated });
      },

      updateMeterage: (id, newMeters) => {
        get().updateLengthDm(id, metersToDecimeters(newMeters));
      },

      clearCart: () => set({ items: [] }),

      getTotalCutDm: () =>
        get().items.reduce(
          (acc, item) => (item.isSwatch ? acc : acc + item.lengthDm),
          0
        ),

      getTotalMeterage: () => decimetersToMeters(get().getTotalCutDm()),

      getQuote: (opts) =>
        calculateOrderQuote({
          items: get().items.map((i) => ({
            id: i.id,
            productId: i.productId,
            title: i.title,
            pricePerMeterPaise: i.pricePerMeterPaise,
            lengthDm: i.lengthDm,
            isSwatch: i.isSwatch,
            isRemnant: i.isRemnant,
            remnantDiscountPct: i.remnantDiscountPct,
            hsnCode: i.hsnCode,
          })),
          destinationCountry: opts?.destinationCountry || "IN",
          destinationStateCode: opts?.destinationStateCode || "07",
          packagingMode: opts?.packagingMode || "standard_boxed_core",
          availableSwatchCreditPaise: opts?.availableSwatchCreditPaise || 0,
          currency: opts?.currency || "INR",
          effectiveInrPerUsd: opts?.effectiveInrPerUsd,
        }),

      getVolumeDiscountAmount: () =>
        get().getQuote().tradeDiscountPaise / 100,

      getCartTotal: () => get().getQuote().taxableGoodsPaise / 100,
    }),
    {
      name: "fabriclicious-cart-storage-v2",
    }
  )
);
