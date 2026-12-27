import { useEffect } from "react";
import { PUBLIC_R2_BASE_URL, SafeProductImage, type ProductItem } from "./safe-product-image";

export type CartLine = ProductItem & {
  sku: string;
  quantity: number;
  unitPriceCents: number;
};

const money = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);

export function CartDrawer({
  open,
  lines,
  onClose,
  onQuantityChange,
  onRemove,
}: {
  open: boolean;
  lines: CartLine[];
  onClose: () => void;
  onQuantityChange: (variantId: string, quantity: number) => void;
  onRemove: (variantId: string) => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const subtotal = lines.reduce((sum, line) => sum + line.unitPriceCents * line.quantity, 0);

  return (
    <div
      onClick={onClose}
      style={{ position: "fixed", inset: 0, zIndex: 60, background: "rgba(3,7,18,.65)" }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        onClick={(event) => event.stopPropagation()}
        style={{
          position: "absolute",
          insetBlock: 0,
          right: 0,
          width: "min(420px, 100%)",
          display: "flex",
          flexDirection: "column",
          gap: 16,
          padding: 20,
          background: "var(--surface)",
          color: "var(--text)",
          borderLeft: "1px solid var(--border)",
        }}
      >
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ margin: 0 }}>Your cart</h2>
          <button type="button" className="btn" onClick={onClose} autoFocus>Close</button>
        </header>

        <div style={{ flex: 1, overflowY: "auto" }}>
          {lines.length === 0 && <p className="muted">Your cart is empty.</p>}
          {lines.map((line) => (
            <div
              key={line.id}
              style={{ display: "flex", gap: 12, padding: "12px 0", borderBottom: "1px solid var(--border)" }}
            >
              <div style={{ width: 72, height: 72, flexShrink: 0, overflow: "hidden", borderRadius: 10 }}>
                <SafeProductImage product={line} r2BaseUrl={PUBLIC_R2_BASE_URL} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <strong>{line.title}</strong>
                <div className="muted" style={{ fontSize: 13 }}>{line.variantColor} · {line.sku}</div>
                <div className="row" style={{ marginTop: 8 }}>
                  <button
                    type="button"
                    className="btn"
                    disabled={line.quantity <= 1}
                    aria-label={`Decrease quantity of ${line.title}`}
                    onClick={() => onQuantityChange(line.id, line.quantity - 1)}
                  >−</button>
                  <span>{line.quantity}</span>
                  <button
                    type="button"
                    className="btn"
                    aria-label={`Increase quantity of ${line.title}`}
                    onClick={() => onQuantityChange(line.id, line.quantity + 1)}
                  >+</button>
                  <button
                    type="button"
                    aria-label={`Remove ${line.title}`}
                    onClick={() => onRemove(line.id)}
                    style={{ minHeight: 44, border: 0, background: "none", color: "var(--danger)", cursor: "pointer" }}
                  >Remove</button>
                </div>
              </div>
              <span>{money(line.unitPriceCents * line.quantity)}</span>
            </div>
          ))}
        </div>

        <footer>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
            <span>Subtotal</span>
            <strong>{money(subtotal)}</strong>
          </div>
          {lines.length > 0 && (
            <a href="/checkout" className="btn" style={{ width: "100%" }}>Checkout</a>
          )}
        </footer>
      </aside>
    </div>
  );
}