"use client";

import Image from "next/image";
import Link from "@/components/ui/Link";
import { getBrandLogo } from "@/lib/brand-utils";
import { ProductNameWithHighlightedSize } from "@/components/ui/ProductNameWithHighlightedSize";
import { BestPriceBadge } from "@/components/ui/BestPriceBadge";
import { isLowStock, stockLabel } from "@/lib/stock";
import { useLiveStock, useLiveStockMap } from "@/contexts/live-stock-context";
import { groupLabel, isBestPriceLive, type PricePeer } from "@/lib/best-price";
import { productAlt, productThumb } from "@/lib/image-seo";
import type { TireProduct } from "@/lib/types";
import type { ReactNode } from "react";
import { PrecioTag } from "@/components/ui/PrecioTag";
import { useBranch } from "@/contexts/branch-context";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { mensajeAvisameApertura, mensajeAvisameStock, waHref } from "@/lib/whatsapp";

function formatPrice(price: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(price);
}

function discount(price: number, priceOld: number) {
  return Math.round(((priceOld - price) / priceOld) * 100);
}

const TIRE_SVG = (
  <svg
    className="w-full h-full text-slate-300 group-hover:text-slate-400 transition-colors"
    viewBox="0 0 100 100"
    fill="none"
  >
    <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" />
    <circle cx="50" cy="50" r="28" stroke="currentColor" strokeWidth="4" />
    <circle cx="50" cy="50" r="10" fill="currentColor" />
  </svg>
);

export function ProductCard({
  product,
  imageFooter,
  isCheapest,
  cheapestLabel,
  peers,
  note,
  priority = false,
}: {
  product: TireProduct;
  imageFooter?: ReactNode;
  isCheapest?: boolean;
  /** Medida a la que se refiere el tag, para listados con medidas mezcladas. */
  cheapestLabel?: string;
  /** Productos de su mismo grupo: con esto el tag se recalcula con stock y precio vivos. */
  peers?: PricePeer[];
  note?: ReactNode;
  /** Imagen con carga prioritaria: para las primeras tarjetas de un listado (son el LCP). */
  priority?: boolean;
}) {
  const hasImage =
    !!product.imageUrl && product.imageUrl !== "/images/tire-placeholder.webp";
  const brandLogo = getBrandLogo(product.brandId);

  // Corrige stock/precio horneados en el build con el valor real del POS
  // apenas se resuelve el fetch del catálogo vivo (ver LiveStockProvider).
  const { selectedBranch: branch } = useBranch();
  const live = useLiveStock(product.id);
  const price = live?.price ?? product.price;
  const stock = live?.stock ?? product.stock;
  const enStock = live?.enStock ?? product.enStock;
  const liveMap = useLiveStockMap();
  const best = peers ? isBestPriceLive(product.id, peers, liveMap) : !!isCheapest;

  return (
    <article className={`group bg-white rounded-2xl border transition-all duration-300 overflow-hidden flex flex-col border-2 border-slate-200 hover:border-black hover:shadow-[5px_5px_0_0_#ff1e00] hover:-translate-y-0.5`}>
      {/* Image */}
      <Link href={`/productos/${product.slug}`} className="relative bg-white pt-[108%] md:pt-[95%] overflow-hidden block">
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-2 items-start">
          {best && <BestPriceBadge label={cheapestLabel ?? groupLabel(product)} className="hidden md:flex" />}
          {product.priceOld && (
            <span className="bg-red-600 text-white text-[10px] font-black px-2.5 py-1 rounded-md shadow-lg uppercase tracking-tighter">
              {discount(price, product.priceOld)}% OFF
            </span>
          )}
          {product.isCarga && (
            <span className="bg-orange-600 text-white text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md shadow-md">
              Carga
            </span>
          )}
          {product.isAT && (
            <span className="bg-emerald-700 text-white text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md shadow-md">
              A/T
            </span>
          )}
        </div>
        {/* En móvil el badge baja a la esquina inferior derecha para no tapar la foto. */}
        {best && (
          <div className="absolute bottom-3 right-3 z-10 md:hidden">
            <BestPriceBadge label={cheapestLabel ?? groupLabel(product)} />
          </div>
        )}
        <div className="absolute inset-0 p-1 pt-6 md:pt-1">
          {hasImage ? (
            <div className="relative w-full h-full">
              <Image
                src={productThumb(product.imageUrl)}
                alt={productAlt(product)}
                fill
                className="object-contain group-hover:scale-105 transition-transform duration-300"
                sizes="(max-width: 768px) 100vw, 33vw"
                priority={priority}
              />
            </div>
          ) : (
            <div className="flex items-center justify-center w-full h-full max-h-32">
              {TIRE_SVG}
            </div>
          )}
        </div>

        {imageFooter && (
          <div className="absolute bottom-2 left-0 right-0 z-10 flex justify-center px-3">
            {imageFooter}
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-3">
          <Link href={`/marcas/${product.brandId}`} className="group/brand">
            {brandLogo ? (
              <img src={brandLogo} alt={product.brand} className="h-6 w-auto object-contain max-w-[100px] transition-all hover:scale-105" />
            ) : (
              <span className="text-sm font-black text-navy-700 uppercase tracking-tight group-hover/brand:text-navy-900 transition-colors">
                {product.brand}
              </span>
            )}
          </Link>
          {product.tags[0] && (
            <span className={`text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-wider whitespace-nowrap shadow-sm ${
              product.tags[0].toLowerCase().includes('pack') 
                ? 'bg-black text-white' 
                : 'bg-slate-200 text-slate-700'
            }`}>
              {product.tags[0]}
            </span>
          )}
        </div>

        {/* La medida es lo que la gente busca en la grilla: va grande y en su
            propia línea; el modelo, chico debajo. */}
        <h3 className="mb-1.5 text-[13px] font-semibold leading-snug text-slate-600 line-clamp-3" title={product.model}>
          <Link href={`/productos/${product.slug}`} className="hover:text-black transition-colors">
            <ProductNameWithHighlightedSize product={product} sizeClassName="block font-display text-[1.6rem] font-extrabold italic leading-none tracking-tight text-black mb-1" />
          </Link>
        </h3>

        {note && (
          <p className="text-xs text-emerald-700 font-semibold leading-snug mb-2">
            {note}
          </p>
        )}



        {/* Price */}
        <div className="mt-auto">
          {product.priceOld && (
            <span className="text-slate-400 line-through text-xs block break-words">
              {formatPrice(product.priceOld)}
            </span>
          )}
          <div className="flex flex-col items-start gap-0.5">
            {/* Precio como etiqueta: amarillo de góndola, inclinado como el logo.
                Es lo primero que se lee de la tarjeta. */}
            <PrecioTag className="-ml-0.5">{formatPrice(price)}</PrecioTag>
            {product.tags.find(t => t.toLowerCase().startsWith('pack')) && (() => {
              const packTag = product.tags.find(t => t.toLowerCase().startsWith('pack'));
              const match = packTag?.match(/x(\d+)/i);
              if (match && match[1]) {
                const qty = parseInt(match[1], 10);
                const unitPrice = price / qty;
                return (
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide bg-slate-100 px-2 py-0.5 rounded">
                    {formatPrice(unitPrice)} c/u
                  </span>
                );
              }
              return null;
            })()}
          </div>

          {typeof stock === "number" && enStock && (
            <p className={`text-[11px] font-bold mt-1.5 flex items-center gap-1.5 ${isLowStock(stock) ? "text-amber-600" : "text-emerald-600"}`}>
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isLowStock(stock) ? "bg-amber-500" : "bg-emerald-500"}`} />
              {stockLabel(stock)}
            </p>
          )}

          {enStock ? (
            <Link
              href={`/productos/${product.slug}`}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-orange-500 py-2.5 text-sm font-black !text-white !no-underline shadow-md shadow-orange-500/20 transition-all hover:bg-orange-600 hover:shadow-lg hover:shadow-orange-500/30 active:scale-[0.98]"
            >
              Ver detalle
              <svg className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          ) : (
            // Sin stock no es un callejón sin salida: deja el pedido por
            // WhatsApp para avisarle cuando entre (o cuando abra la sucursal).
            <>
              {/* Un local que todavía no abrió no está "sin stock": está por abrir. */}
              <p className="mt-1.5 text-[11px] font-bold text-slate-500">
                {branch.apertura ? `${branch.shortName} abre ${branch.apertura}` : `Sin stock en ${branch.shortName}`}
              </p>
              <WhatsAppLink
                href={waHref(branch.whatsapp, branch.apertura ? mensajeAvisameApertura(branch.shortName) : mensajeAvisameStock(`${product.brand} ${product.model}`, branch.shortName))}
                className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-navy-900 bg-white px-3 py-2.5 text-center text-[13px] leading-tight min-[400px]:text-sm font-black text-navy-900 transition-colors hover:bg-navy-900 hover:text-white"
              >
                {branch.apertura ? "Avisame cuando abra" : "Avisame cuando entre"}
              </WhatsAppLink>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
