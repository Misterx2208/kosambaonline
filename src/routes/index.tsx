import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Clock3, Coffee, Leaf, Minus, Plus, ShoppingBag, Utensils } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import breakfastPhoto from "@/assets/kosamba-breakfast.jpg";
import { Button } from "@/components/ui/button";
import { CommunityBoard } from "@/components/community-board";
import { getPublicMenu } from "@/lib/kosamba.functions";
import type { Tables } from "@/integrations/supabase/types";

type MenuItem = Tables<"menu_items">;
type Cart = Record<string, number>;
const ALL_ITEMS_CATEGORY = "__all_items__";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  loader: () => getPublicMenu(),
  head: () => ({
    meta: [
      { title: "Online Kosamba | Breakfast & Community" },
      { name: "description", content: "Order fresh Kosamba breakfast favourites, chai and coffee, and share a note on the community board." },
      { property: "og:title", content: "Online Kosamba | Breakfast & Community" },
      { property: "og:description", content: "Fresh breakfast favourites and neighbourhood notes from Online Kosamba." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { items, whatsappNumber, posts } = Route.useLoaderData();
  const [cart, setCart] = useState<Cart>({});
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [orderNote, setOrderNote] = useState("");
  const visibleItems = items as MenuItem[];
  const categories = useMemo(() => [...new Set(visibleItems.map((item) => item.category))], [visibleItems]);
  const [selectedCategory, setSelectedCategory] = useState(ALL_ITEMS_CATEGORY);
  const currentCategory = selectedCategory === ALL_ITEMS_CATEGORY || !categories.includes(selectedCategory)
    ? ALL_ITEMS_CATEGORY
    : selectedCategory;
  const categoryItems = currentCategory === ALL_ITEMS_CATEGORY
    ? visibleItems
    : visibleItems.filter((item) => item.category === currentCategory);
  const cartItems = visibleItems.filter((item) => (cart[item.id] ?? 0) > 0);
  const itemCount = Object.values(cart).reduce((sum, count) => sum + count, 0);
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * (cart[item.id] ?? 0), 0);

  useEffect(() => {
    const stored = window.localStorage.getItem("kosamba-cart");
    if (!stored) return;
    try {
      const parsed: unknown = JSON.parse(stored);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) setCart(parsed as Cart);
    } catch {
      window.localStorage.removeItem("kosamba-cart");
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem("kosamba-cart", JSON.stringify(cart));
  }, [cart]);

  function changeQuantity(id: string, change: number) {
    setCart((current) => {
      const next = Math.max(0, (current[id] ?? 0) + change);
      const updated = { ...current };
      if (next === 0) delete updated[id];
      else updated[id] = next;
      return updated;
    });
  }

  function placeOrder() {
    const number = whatsappNumber.replace(/\D/g, "");
    if (!number || cartItems.length === 0) return;
    const lines = [
      "Hello Online Kosamba! I would like to order:",
      "",
      ...cartItems.map((item) => `${cart[item.id]} × ${item.name} — ₹${(item.price * (cart[item.id] ?? 0)).toFixed(2)}`),
      "",
      `Total: ₹${subtotal.toFixed(2)}`,
      ...(customerName.trim() ? [`Name: ${customerName.trim()}`] : []),
      ...(orderNote.trim() ? [`Note: ${orderNote.trim()}`] : []),
    ];
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener,noreferrer");
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 backdrop-blur-sm">
          <a href="/" className="flex items-center gap-2" aria-label="Online Kosamba home">
            <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground"><Coffee className="size-5" /></span>
            <span className="font-display text-xl font-bold">Online Kosamba</span>
          </a>
          <div className="flex items-center gap-5">
            <nav aria-label="Main navigation" className="hidden items-center gap-5 text-sm font-medium sm:flex">
              <a href="#menu" className="transition-colors hover:text-primary">Menu</a>
              <a href="#community" className="transition-colors hover:text-primary">Community</a>
            </nav>
            <Button type="button" variant="outline" size="icon" className="relative" onClick={() => setCheckoutOpen(true)} aria-label={`Open basket, ${itemCount} items`}>
              <ShoppingBag className="size-5" />
              {itemCount > 0 && <span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs text-primary-foreground">{itemCount}</span>}
            </Button>
          </div>
        </header>

        <section className="relative isolate min-h-[31rem] overflow-hidden border-b border-border sm:min-h-[34rem] md:min-h-[36rem]">
          <img src={breakfastPhoto} alt="Fresh poha and a glass of chai at Online Kosamba" width={1280} height={960} className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/20 to-foreground/5" />
          <div className="relative mx-auto flex min-h-[31rem] max-w-7xl items-end px-5 pb-12 pt-16 sm:min-h-[34rem] sm:px-8 md:min-h-[36rem] md:pb-16">
            <div className="max-w-3xl text-background">
              <p className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-background/90">
                <span className="h-px w-8 bg-accent" />Fresh mornings, Kosamba style
              </p>
              <h1 className="font-display text-5xl font-bold leading-none sm:text-6xl md:text-7xl">Only Breakfast</h1>
              <p className="mt-5 flex items-center gap-2 text-base leading-7 text-background/95">
                <Clock3 className="size-4 shrink-0" aria-hidden="true" />Home delivery 8:00 AM to 10:00 AM.
              </p>
              <Button asChild size="lg" className="mt-7">
                <a href="#menu">Explore breakfast <ArrowRight /></a>
              </Button>
            </div>
          </div>
        </section>

        <section id="menu" className="border-t border-border pb-24 pt-10 sm:pt-14">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary"><span className="h-1 w-7 rounded-full bg-primary" />Made for your morning</p>
              <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Breakfast menu</h2>
            </div>
            {categories.length > 0 && <div className="flex max-w-full gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Breakfast categories"><Button type="button" role="tab" aria-selected={currentCategory === ALL_ITEMS_CATEGORY} variant={currentCategory === ALL_ITEMS_CATEGORY ? "default" : "secondary"} size="sm" className="shrink-0" onClick={() => setSelectedCategory(ALL_ITEMS_CATEGORY)}>All items</Button>{categories.map((category) => <Button key={category} type="button" role="tab" aria-selected={currentCategory === category} variant={currentCategory === category ? "default" : "secondary"} size="sm" className="shrink-0" onClick={() => setSelectedCategory(category)}>{category}</Button>)}</div>}
          </div>
          {categoryItems.length > 0 ? (
            <div className="mt-7 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3">
              {categoryItems.map((item) => {
                const categoryName = item.category.toLowerCase();
                const CategoryIcon = categoryName.includes("tea") || categoryName.includes("coffee")
                  ? Coffee
                  : categoryName.includes("local") || categoryName.includes("favourite")
                    ? Leaf
                    : Utensils;

                return (
                  <article key={item.id} className="flex min-h-48 flex-col rounded-md border border-border bg-card p-4 transition-colors hover:border-primary/45 motion-safe:transition-transform motion-safe:hover:-translate-y-0.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex size-11 shrink-0 items-center justify-center rounded-md bg-accent/70 text-accent-foreground">
                        <CategoryIcon className="size-5" aria-hidden="true" />
                      </div>
                      <span className="max-w-[65%] truncate pt-1 text-right text-xs font-medium text-muted-foreground">{item.category}</span>
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold leading-snug">{item.name}</h3>
                    {item.description && <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted-foreground">{item.description}</p>}
                    <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                      <p className="text-lg font-bold text-primary">₹{item.price.toFixed(2)}</p>
                      <div className="flex shrink-0 items-center gap-2">
                        {(cart[item.id] ?? 0) > 0 && <><Button size="icon" variant="outline" aria-label={`Remove one ${item.name}`} onClick={() => changeQuantity(item.id, -1)}><Minus className="size-4" /></Button><span className="min-w-5 text-center text-sm font-semibold tabular-nums">{cart[item.id]}</span></>}
                        <Button size="icon" variant={(cart[item.id] ?? 0) > 0 ? "secondary" : "default"} aria-label={`Add ${item.name} to basket`} onClick={() => changeQuantity(item.id, 1)}><Plus className="size-4" /></Button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : <div className="py-14 text-center text-muted-foreground">The menu is being prepared. Check back soon.</div>}
        </section>
      </div>

      <CommunityBoard initialPosts={posts} />

      {itemCount > 0 && <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/95 p-4 backdrop-blur-sm"><div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-1 sm:px-7"><div><p className="text-sm font-semibold">{itemCount} {itemCount === 1 ? "item" : "items"}</p><p className="text-sm text-muted-foreground">₹{subtotal.toFixed(2)}</p></div><Button onClick={() => setCheckoutOpen(true)} className="min-w-40">Checkout <ArrowRight /></Button></div></div>}

      {checkoutOpen && <div className="fixed inset-0 z-30 flex items-end justify-center bg-foreground/35 sm:items-center sm:p-4" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setCheckoutOpen(false); }}><section role="dialog" aria-modal="true" aria-labelledby="checkout-title" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-background p-6 sm:rounded-2xl"><div className="flex items-start justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Almost there</p><h2 id="checkout-title" className="mt-1 font-display text-2xl font-bold">Your order</h2></div><Button variant="ghost" size="sm" onClick={() => setCheckoutOpen(false)}>Close</Button></div>
        {cartItems.length === 0 ? <p className="py-10 text-center text-muted-foreground">Your basket is empty.</p> : <><div className="mt-4 divide-y divide-border">{cartItems.map((item) => <div key={item.id} className="flex items-center justify-between gap-4 py-3"><div><p className="font-medium">{item.name}</p><p className="text-sm text-muted-foreground">₹{item.price.toFixed(2)} each</p></div><div className="flex items-center gap-2"><Button size="icon" variant="outline" aria-label={`Remove one ${item.name}`} onClick={() => changeQuantity(item.id, -1)}><Minus /></Button><span className="min-w-5 text-center">{cart[item.id]}</span><Button size="icon" variant="outline" aria-label={`Add one ${item.name}`} onClick={() => changeQuantity(item.id, 1)}><Plus /></Button></div><span className="w-20 text-right font-semibold">₹{(item.price * (cart[item.id] ?? 0)).toFixed(2)}</span></div>)}</div>
          <label className="mt-4 block text-sm font-medium">Your name <input maxLength={80} value={customerName} onChange={(event) => setCustomerName(event.target.value)} className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-base outline-none focus-visible:ring-1 focus-visible:ring-ring" /></label>
          <label className="mt-4 block text-sm font-medium">Delivery Address<textarea maxLength={240} value={orderNote} onChange={(event) => setOrderNote(event.target.value)} rows={2} className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-base outline-none focus-visible:ring-1 focus-visible:ring-ring" /></label>
          <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-lg font-bold"><span>Total</span><span>₹{subtotal.toFixed(2)}</span></div>
          <Button className="mt-4 w-full" disabled={!whatsappNumber || cartItems.length === 0} onClick={placeOrder}>Continue on WhatsApp <ArrowRight /></Button>{!whatsappNumber && <p className="mt-2 text-center text-sm text-muted-foreground">WhatsApp ordering is not set up yet.</p>}
        </>}
        </section></div>}
      <footer className="border-t border-border py-7"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 text-sm text-muted-foreground sm:px-8"><span>© Online Kosamba</span><a href="/manager" className="transition-colors hover:text-foreground">Manager</a></div></footer>
    </main>
  );
}
