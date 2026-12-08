import React, { useEffect, useRef } from 'react';
import { FLAVOURS } from '../data';
import { formatArabicPrice, toArabicDigits } from '../lib/motion';

export interface CartEntry {
  key: string;
  kind: 'bag' | 'pack';
  flavours: number[];
  qty: number;
}

interface CartDrawerProps {
  open: boolean;
  cart: CartEntry[];
  totalItems: number;
  cartTotal: number;
  pouchUrls: string[];
  orderConfirmedId: string | null;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  cart,
  totalItems,
  cartTotal,
  pouchUrls,
  orderConfirmedId,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
}) => {
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (drawerRef.current?.contains(target)) return;
      if (target.closest('.chip-bag')) return;
      onClose();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onPointerDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={drawerRef}
      className="cart-pop"
      role="dialog"
      aria-modal="true"
      aria-label="سلة التسوق"
    >
      <div className="cart-head">
        <span className="disp cart-title">
          سلتك ({toArabicDigits(totalItems)})
        </span>
        <button
          ref={closeBtnRef}
          type="button"
          className="cart-close"
          onClick={onClose}
          aria-label="إغلاق السلة"
        >
          ×
        </button>
      </div>

      {orderConfirmedId ? (
        <div className="cart-confirmed">
          <div className="cart-confirmed-title">
            تم تأكيد طلبك بنجاح ({orderConfirmedId})
          </div>
          <p className="cart-confirmed-copy">
            سيتم تحميص وطحن تشكيلتك طازجة وتجهيزها للتوصيل خلال ٢٤ ساعة.
          </p>
        </div>
      ) : cart.length === 0 ? (
        <p className="cart-empty">
          سلتك فارغة حالياً. اختر قهوتك من المتجر أو صمّم صندوق الهدايا بالأسفل.
        </p>
      ) : (
        <div className="cart-body">
          <div className="cart-items">
            {cart.map((item) => {
              const firstFlav = FLAVOURS[item.flavours[0]];
              const thumbUrl = pouchUrls[item.flavours[0]];
              const unitPrice = item.kind === 'pack' ? 10.5 : firstFlav.price;
              return (
                <div key={item.key} className="cart-item">
                  <div className="cart-item-main">
                    <span
                      className="spr cart-item-thumb"
                      style={{
                        backgroundImage: thumbUrl ? `url(${thumbUrl})` : undefined,
                        backgroundColor: thumbUrl ? undefined : firstFlav.color,
                      }}
                    />
                    <div className="cart-item-info">
                      <div className="cart-item-name">
                        {item.kind === 'pack' ? 'صندوق ٣ نكهات خاصة' : firstFlav.name}
                      </div>
                      <div className="cart-item-sub">
                        {item.kind === 'pack'
                          ? `${item.flavours.map((f) => FLAVOURS[f].cardLines[0]).join(' · ')} — ${formatArabicPrice(unitPrice)} د.أ`
                          : `عبوة ٢٥٠ غ — ${formatArabicPrice(unitPrice)} د.أ`}
                      </div>
                    </div>
                  </div>

                  <div className="cart-item-actions">
                    <div className="cart-qty" aria-label="الكمية">
                      <button
                        type="button"
                        className="cart-qty-btn"
                        aria-label="إنقاص الكمية"
                        onClick={() => onUpdateQty(item.key, -1)}
                      >
                        −
                      </button>
                      <span className="cart-qty-num">{toArabicDigits(item.qty)}</span>
                      <button
                        type="button"
                        className="cart-qty-btn"
                        aria-label="زيادة الكمية"
                        onClick={() => onUpdateQty(item.key, 1)}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="cart-remove-btn"
                      onClick={() => onRemoveItem(item.key)}
                      aria-label="حذف المنتج"
                    >
                      حذف
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="cart-summary">
            <span>المجموع</span>
            <span className="cart-total-num">{formatArabicPrice(cartTotal)} د.أ</span>
          </div>

          <button
            type="button"
            className="cart-checkout-btn"
            onClick={onCheckout}
          >
            تأكيد الطلب
          </button>
        </div>
      )}
    </div>
  );
};
