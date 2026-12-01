import React, { useEffect, useState } from 'react';
import { Check, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatApparelPrice, getFabricColorById } from '../data/apparel';
import { CartItem, CurrencyCode } from '../types/apparel';
import { GarmentVectorIllustration } from './GarmentVectorIllustration';

interface CartDrawerProps {
  items: CartItem[];
  currency: CurrencyCode;
  onUpdateQty: (productId: string, size: string, delta: number) => void;
  onRemoveItem: (productId: string, size: string) => void;
  onClearCart: () => void;
  onClose: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  items,
  currency,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onClose,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('+998 ');
  const [customerAddress, setCustomerAddress] = useState('');
  const [orderConfirmedId, setOrderConfirmedId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const subtotalUzs = items.reduce(
    (sum, item) => sum + item.product.priceUzs * item.quantity,
    0
  );
  const freeDeliveryThreshold = 1500000;
  const deliveryFee = subtotalUzs >= freeDeliveryThreshold || subtotalUzs === 0 ? 0 : 35000;
  const totalUzs = subtotalUzs + deliveryFee;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      setFormError("Iltimos, ism, telefon va manzilni to'liq kiriting.");
      return;
    }
    setFormError('');
    const orderNum = `#SR-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderConfirmedId(orderNum);
    onClearCart();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Savat"
    >
      <div
        className="w-full max-w-md h-full bg-white dark:bg-[#161920] border-l border-stone-200 dark:border-zinc-800 flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-[#1E3A8A] dark:text-[#60A5FA]" />
            <h2 className="font-display text-base font-bold text-[#111315] dark:text-white">
              Savat ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="p-2 rounded-lg text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {orderConfirmedId ? (
            <div className="p-5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 space-y-2">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                <Check className="w-4 h-4" />
                <span>Buyurtma {orderConfirmedId} tasdiqlandi</span>
              </div>
              <p className="text-xs leading-relaxed text-emerald-700 dark:text-emerald-400">
                Kuryerimiz tez orada {customerPhone} raqamiga bog'lanib, yetkazib berish vaqtini
                kelishib oladi. Naqd yoki karta orqali to'lov mavjud.
              </p>
              <button
                type="button"
                onClick={() => {
                  setOrderConfirmedId(null);
                  onClose();
                }}
                className="mt-2 px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-medium"
              >
                Katalogga qaytish
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <ShoppingBag className="w-10 h-10 mx-auto text-stone-300 dark:text-zinc-700" />
              <p className="text-sm font-medium text-stone-700 dark:text-zinc-300">
                Savatingiz hozircha bo'sh
              </p>
              <p className="text-xs text-stone-500 dark:text-zinc-400">
                O'zingizga yoqqan kiyim va o'lchamni tanlab savatga qo'shing.
              </p>
            </div>
          ) : (
            <>
              {items.map((item) => {
                const col = getFabricColorById(item.product.colorId);
                return (
                  <div
                    key={`${item.product.id}-${item.size}`}
                    className="flex gap-3.5 pb-4 border-b border-stone-100 dark:border-zinc-800"
                  >
                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-[#ECEAE3] dark:bg-[#11141B] shrink-0">
                      {item.product.imageUrl ? (
                        <img
                          src={item.product.imageUrl}
                          alt={item.product.titleUz}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <GarmentVectorIllustration
                          category={item.product.category}
                          colorHex={col.hex}
                          brand={item.product.brand}
                          titleUz={item.product.titleUz}
                        />
                      )}
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-[#111315] dark:text-white truncate">
                            {item.product.titleUz}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.product.id, item.size)}
                            aria-label="O'chirish"
                            className="text-stone-400 hover:text-red-600 p-0.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                          O'lcham: <span className="font-mono font-semibold">{item.size}</span> ·{' '}
                          {col.nameUz}
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-2">
                        <div className="inline-flex items-center rounded-lg border border-stone-200 dark:border-zinc-800">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.product.id, item.size, -1)}
                            aria-label="Kamaytirish"
                            className="p-1.5 text-stone-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-mono tabular-nums font-medium">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.product.id, item.size, 1)}
                            aria-label="Ko'paytirish"
                            className="p-1.5 text-stone-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="font-mono tabular-nums text-xs font-semibold text-[#111315] dark:text-white">
                          {formatApparelPrice(item.product.priceUzs * item.quantity, currency)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Checkout Verification Form */}
              <form id="checkout-form" onSubmit={handleCheckout} className="pt-2 space-y-3">
                <div className="text-xs font-semibold text-[#111315] dark:text-white">
                  Yetkazib berish ma'lumotlari (Kuryerga to'lov mavjud)
                </div>
                {formError && (
                  <p className="text-xs text-red-600 dark:text-red-400">{formError}</p>
                )}
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ism va familiyangiz"
                  className="w-full rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141B] px-3 py-2 text-xs text-[#111315] dark:text-white"
                />
                <input
                  type="text"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Telefon raqamingiz (+998 ...)"
                  className="w-full rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141B] px-3 py-2 text-xs font-mono text-[#111315] dark:text-white"
                />
                <input
                  type="text"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  placeholder="Shahar, tuman va ko'cha manzili"
                  className="w-full rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141B] px-3 py-2 text-xs text-[#111315] dark:text-white"
                />
              </form>
            </>
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && !orderConfirmedId && (
          <div className="p-5 border-t border-stone-200 dark:border-zinc-800 bg-[#F6F5F2] dark:bg-[#11141B] space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-stone-600 dark:text-zinc-400">
                <span>Mahsulotlar:</span>
                <span className="font-mono tabular-nums">
                  {formatApparelPrice(subtotalUzs, currency)}
                </span>
              </div>
              <div className="flex justify-between text-stone-600 dark:text-zinc-400">
                <span>Yetkazib berish:</span>
                <span className="font-mono tabular-nums">
                  {deliveryFee === 0 ? 'Bepul' : formatApparelPrice(deliveryFee, currency)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#111315] dark:text-white pt-1.5 border-t border-stone-200 dark:border-zinc-800">
                <span>Jami:</span>
                <span className="font-mono tabular-nums">
                  {formatApparelPrice(totalUzs, currency)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              className="w-full py-3 rounded-xl bg-[#1E3A8A] hover:bg-[#172E6E] text-white text-sm font-semibold transition-colors"
            >
              Buyurtmani tasdiqlash
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
