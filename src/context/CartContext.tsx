import React, { createContext, useContext, useEffect, useState } from 'react';
import { loadStore } from '../services/dataService';
import type { CartItem, EquipmentItem } from '../types/domain';

const CART_STORAGE_KEY = 'ac_equipment_cart_v1';
const PENDING_CART_KEY = 'ac_pending_cart_eq';

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  resolvedItems: Array<{ item: EquipmentItem; quantity: number; lineTotal: number }>;
  subtotalEtb: number;
  addItem: (equipment: EquipmentItem, quantity?: number) => boolean;
  updateQuantity: (equipmentId: string, quantity: number) => void;
  removeItem: (equipmentId: string) => void;
  clearCart: () => void;
  savePendingCartEquipment: (equipmentId: string) => void;
  consumePendingCartEquipment: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota errors
    }
  }, [items]);

  const store = loadStore();
  const publishedEquipment = store.equipmentItems.filter(
    (e) => e.publicationStatus === 'PUBLISHED',
  );

  const resolvedItems = items
    .map((ci) => {
      const eq = publishedEquipment.find((e) => e.id === ci.equipmentId);
      if (!eq) return null;
      const unitPrice = eq.priceEtb ?? 0;
      return {
        item: eq,
        quantity: ci.quantity,
        lineTotal: unitPrice * ci.quantity,
      };
    })
    .filter(
      (
        entry,
      ): entry is { item: EquipmentItem; quantity: number; lineTotal: number } =>
        entry !== null,
    );

  const totalCount = resolvedItems.reduce((sum, entry) => sum + entry.quantity, 0);
  const subtotalEtb = resolvedItems.reduce((sum, entry) => sum + entry.lineTotal, 0);

  const addItem = (equipment: EquipmentItem, quantity = 1): boolean => {
    if (
      equipment.publicationStatus !== 'PUBLISHED' ||
      equipment.availability === 'OUT_OF_STOCK' ||
      equipment.priceEtb === null
    ) {
      return false;
    }

    setItems((prev) => {
      const existing = prev.find((i) => i.equipmentId === equipment.id);
      if (existing) {
        return prev.map((i) =>
          i.equipmentId === equipment.id
            ? { ...i, quantity: Math.min(99, i.quantity + quantity) }
            : i,
        );
      }
      return [...prev, { equipmentId: equipment.id, quantity: Math.max(1, quantity) }];
    });
    return true;
  };

  const savePendingCartEquipment = (equipmentId: string) => {
    try {
      sessionStorage.setItem(PENDING_CART_KEY, equipmentId);
    } catch {
      // Ignore storage errors
    }
  };

  const consumePendingCartEquipment = () => {
    try {
      const pendingId = sessionStorage.getItem(PENDING_CART_KEY);
      if (!pendingId) return;
      sessionStorage.removeItem(PENDING_CART_KEY);
      const latestStore = loadStore();
      const target = latestStore.equipmentItems.find(
        (e) => e.id === pendingId && e.publicationStatus === 'PUBLISHED',
      );
      if (target) {
        addItem(target, 1);
      }
    } catch {
      // Ignore storage errors
    }
  };

  const updateQuantity = (equipmentId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(equipmentId);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.equipmentId === equipmentId
          ? { ...i, quantity: Math.min(99, quantity) }
          : i,
      ),
    );
  };

  const removeItem = (equipmentId: string) => {
    setItems((prev) => prev.filter((i) => i.equipmentId !== equipmentId));
  };

  const clearCart = () => setItems([]);

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        resolvedItems,
        subtotalEtb,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        savePendingCartEquipment,
        consumePendingCartEquipment,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
