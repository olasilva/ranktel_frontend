import { useEffect, useState } from 'react';
import { naira } from '../../format.js';
import Loader from '../../components/Loader.jsx';
import CopyTrackingCode from '../../components/CopyTrackingCode.jsx';
import Seo from '../../components/Seo.jsx';
import { useAuth } from '../../AuthContext.jsx';
import { STORE_POLICY_DRAFT } from '../../storeInfo.js';
import {
  confirmStorePayment, createAdminProduct, createAdminUpdate, deleteAdminProduct, deleteAdminUpdate,
  getAdminOrders, getAdminProducts, getAdminUpdates, sendAdminMessage, updateAdminOrderStatus,
  updateAdminProduct, updateAdminUpdate, uploadAdminImage, verifyAdminOrderPayment,
} from '../../api.js';

const STATUSES = ['paid', 'processing', 'ready_for_pickup', 'shipped', 'in_transit', 'out_for_delivery', 'completed', 'cancelled'];
const ORDER_CATEGORY_MAP = {
  incoming: new Set(['pending_payment', 'awaiting_store_payment', 'paid']),
  taken: new Set(['processing', 'ready_for_pickup', 'shipped', 'in_transit', 'out_for_delivery']),
  delivered: new Set(['completed']),
};
const ORDER_TABS = [
  ['incoming', 'Incoming orders'],
  ['taken', 'Taken orders'],
  ['delivered', 'Delivered'],
  ['all', 'All orders'],
];
const INVENTORY_APP_URL = import.meta.env.VITE_INVENTORY_APP_URL || 'https://dranks-frontend.vercel.app';
const EMPTY_PRODUCT = {
  name: '', category: 'clothing', price: '', compareAt: '', stock: 'in',
  kicker: 'Ranktel collection', spec: '', blurb: '', image_url: '',
  colors: 'black', sizeType: 'alpha', rangeStart: 36, rangeEnd: 46,
};
const EMPTY_UPDATE = { title: '', body: '', image_url: '' };
const CATEGORY_SIZE_TYPES = { clothing: 'alpha', shoes: 'shoe', bags: 'one', accessories: 'belt' };
const COLOR_PRESETS = [
  ['black', '#15151a'],
  ['white', '#f1eee8'],
  ['ecru', '#d9d2c2'],
  ['cream', '#ebe4d5'],
  ['grey', '#8b8d93'],
  ['charcoal', '#3a3a40'],
  ['navy', '#1d2a4a'],
  ['indigo', '#2b3a67'],
  ['blue', '#3b82f6'],
  ['teal', '#0f766e'],
  ['olive', '#5b5f48'],
  ['green', '#16a34a'],
  ['camo', '#4b5320'],
  ['brown', '#7a5638'],
  ['tan', '#b8956a'],
  ['rust', '#b4511f'],
  ['terracotta', '#b4511f'],
  ['burgundy', '#6d1a2a'],
  ['red', '#dc2626'],
  ['yellow', '#eab308'],
  ['gold', '#d4af37'],
  ['lilac', '#c4b5fd'],
];
const PRESET_HEX = Object.fromEntries(COLOR_PRESETS);

function getSizeLabels(sizeType, rangeStart = 36, rangeEnd = 46) {
  if (sizeType === 'alpha') return ['S', 'M', 'L', 'XL', 'XXL'];
  if (sizeType === 'waist') return ['28', '30', '32', '34', '36', '38', '40', '42'];
  if (sizeType === 'belt') return ['S', 'M', 'L', 'XL'];
  if (sizeType === 'one') return ['One Size'];
  if (sizeType === 'shoe') {
    const start = Math.max(1, Number(rangeStart) || 36);
    const end = Math.max(start, Math.min(100, Number(rangeEnd) || 46));
    const list = [];
    for (let s = start; s <= end && list.length < 30; s += 1) list.push(String(s));
    return list;
  }
  return ['S', 'M', 'L', 'XL', 'XXL'];
}

function buildSizeRows(sizeType, rangeStart, rangeEnd, existing = []) {
  const existingMap = new Map(
    (Array.isArray(existing) ? existing : []).map((row) => [String(row.size), row]),
  );
  return getSizeLabels(sizeType, rangeStart, rangeEnd).map((label) => {
    const prev = existingMap.get(label);
    return {
      size: label,
      stock: prev?.stock ?? 10,
      kuruduStock: prev?.kuruduStock ?? prev?.stock ?? 5,
      orozoStock: prev?.orozoStock ?? prev?.stock ?? 5,
      pickup2h: prev?.pickup2h ?? true,
    };
  });
}

const parseColors = (value) => (
  Array.isArray(value)
    ? value.map((c) => String(c || '').trim()).filter(Boolean)
    : String(value || '').split(',').map((c) => c.trim()).filter(Boolean)
);
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const imageSource = (image) => (
  image && (/^https?:\/\//i.test(image) || /^data:image\//i.test(image) || image.startsWith('/'))
    ? image
    : image ? `/images/${image}` : ''
);

function normalizeColorVariantsMap(rawVariants) {
  const map = {};
  if (Array.isArray(rawVariants)) {
    rawVariants.forEach((entry) => {
      const key = String(entry?.color || '').trim().toLowerCase();
      if (!key) return;
      map[key] = {
        images: Array.isArray(entry.images) ? entry.images.filter(Boolean) : [],
        ...(Array.isArray(entry.sizes) && entry.sizes.length ? { sizes: entry.sizes } : {}),
      };
    });
    return map;
  }
  if (rawVariants && typeof rawVariants === 'object') {
    Object.entries(rawVariants).forEach(([rawKey, entry]) => {
      const key = String(rawKey || '').trim().toLowerCase();
      if (!key || !entry) return;
      map[key] = {
        images: Array.isArray(entry.images) ? entry.images.filter(Boolean) : [],
        ...(Array.isArray(entry.sizes) && entry.sizes.length ? { sizes: entry.sizes } : {}),
      };
    });
  }
  return map;
}

function normalizeSizePayloadRow(row) {
  const kuruduStock = Math.max(0, Number(row.kuruduStock) || 0);
  const orozoStock = Math.max(0, Number(row.orozoStock) || 0);
  return {
    size: row.size,
    stock: kuruduStock + orozoStock,
    kuruduStock,
    orozoStock,
    pickup2h: Boolean(row.pickup2h),
  };
}

const productPayload = (product) => {
  const sizes = buildSizeRows(product.sizeType, product.rangeStart, product.rangeEnd, product.sizes)
    .map(normalizeSizePayloadRow);
  const colors = parseColors(product.colors);
  const variantsMap = normalizeColorVariantsMap(product.colorVariants);
  const colorVariants = colors.map((colorName) => {
    const key = colorName.toLowerCase();
    const variant = variantsMap[key] || {};
    return {
      color: colorName,
      images: Array.isArray(variant.images) ? variant.images.filter(Boolean) : [],
      ...(Array.isArray(variant.sizes) && variant.sizes.length
        ? { sizes: buildSizeRows(product.sizeType, product.rangeStart, product.rangeEnd, variant.sizes).map(normalizeSizePayloadRow) }
        : {}),
    };
  });
  const firstVariantImg = colorVariants.find((v) => v.images.length > 0)?.images[0] || '';
  return {
    ...product,
    price: Number(product.price),
    compareAt: product.compareAt === '' || product.compareAt == null ? null : Number(product.compareAt),
    colors,
    image_url: product.image_url || firstVariantImg,
    rangeStart: Number(product.rangeStart),
    rangeEnd: Number(product.rangeEnd),
    sizes,
    colorVariants,
  };
};

const toDateTimeInput = (value) => {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ''
    : new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

function ImageField({ imageUrl, onUrlChange, onImageFileChange, disabled }) {
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const chooseImage = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!IMAGE_TYPES.has(file.type)) {
      setPreview('');
      onImageFileChange(null);
      setError('Choose a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setPreview('');
      onImageFileChange(null);
      setError('Image must be 5 MB or smaller.');
      return;
    }
    setError('');
    setPreview(URL.createObjectURL(file));
    onImageFileChange(file);
  };
  const changeUrl = (event) => {
    setPreview('');
    setError('');
    onImageFileChange(null);
    onUrlChange(event.target.value);
  };

  return (
    <>
      <label className="label sm:col-span-2">Image URL or public image path<input className="field mt-2" maxLength="2048" placeholder="https://... or clothes.jpeg" value={imageUrl?.startsWith('data:image/') ? '' : imageUrl || ''} onChange={changeUrl} disabled={disabled} /></label>
      <label className="label sm:col-span-2">Or upload a JPEG, PNG, or WebP from this device<input className="field mt-2" type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseImage} disabled={disabled} /></label>
      {error && <p className="text-sm text-rose-400 sm:col-span-2">{error}</p>}
      {(preview || imageUrl) && <img src={preview || imageSource(imageUrl)} alt="Image preview" className="max-h-56 max-w-full object-contain sm:col-span-2" />}
    </>
  );
}

function ProductForm({ product, creating, saving, imageFile, onImageFileChange, onChange, onSubmit, onCancel }) {
  const [customColor, setCustomColor] = useState('');
  const [variantFiles, setVariantFiles] = useState({});
  const [variantUrlInputs, setVariantUrlInputs] = useState({});
  const set = (field) => (event) => {
    onChange({ ...product, [field]: event.target.value });
  };
  const setCategory = (event) => {
    const category = event.target.value;
    const sizeType = product.sizeType === CATEGORY_SIZE_TYPES[product.category]
      ? CATEGORY_SIZE_TYPES[category]
      : product.sizeType;
    onChange({
      ...product,
      category,
      sizeType,
      sizes: buildSizeRows(sizeType, product.rangeStart, product.rangeEnd, product.sizes),
    });
  };
  const selectedColors = parseColors(product.colors);
  const sizeRows = buildSizeRows(product.sizeType, product.rangeStart, product.rangeEnd, product.sizes);

  const updateSizeRow = (sizeLabel, patch) => {
    const nextRows = sizeRows.map((row) => {
      if (row.size !== sizeLabel) return row;
      const merged = { ...row, ...patch };
      const kurudu = Math.max(0, Number(merged.kuruduStock) || 0);
      const orozo = Math.max(0, Number(merged.orozoStock) || 0);
      return { ...merged, kuruduStock: kurudu, orozoStock: orozo, stock: kurudu + orozo };
    });
    onChange({ ...product, sizes: nextRows });
  };

  const setAllSizesQty = (qty) => {
    const val = Math.max(0, Number(qty) || 0);
    onChange({
      ...product,
      sizes: sizeRows.map((row) => ({ ...row, kuruduStock: val, orozoStock: val, stock: val * 2 })),
    });
  };

  const updateColors = (nextList) => {
    const deduped = [];
    const seen = new Set();
    nextList.forEach((entry) => {
      const clean = String(entry || '').trim();
      if (!clean) return;
      const key = clean.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      deduped.push(clean);
    });
    onChange({ ...product, colors: deduped.join(', ') });
  };
  const toggleColor = (colorName) => {
    const exists = selectedColors.some((c) => c.toLowerCase() === colorName.toLowerCase());
    if (exists) {
      updateColors(selectedColors.filter((c) => c.toLowerCase() !== colorName.toLowerCase()));
    } else {
      updateColors([...selectedColors, colorName]);
    }
  };
  const addCustomColor = () => {
    const parts = parseColors(customColor);
    if (!parts.length) return;
    updateColors([...selectedColors, ...parts]);
    setCustomColor('');
  };

  const addVariantImageUrl = (colorKey) => {
    const url = (variantUrlInputs[colorKey] || '').trim();
    if (!url) return;
    const variantsMap = normalizeColorVariantsMap(product.colorVariants);
    const current = variantsMap[colorKey] || { images: [] };
    onChange({
      ...product,
      colorVariants: {
        ...variantsMap,
        [colorKey]: { ...current, images: [...(current.images || []), url] },
      },
    });
    setVariantUrlInputs((cur) => ({ ...cur, [colorKey]: '' }));
  };

  const removeVariantImage = (colorKey, idx) => {
    const variantsMap = normalizeColorVariantsMap(product.colorVariants);
    const current = variantsMap[colorKey] || { images: [] };
    onChange({
      ...product,
      colorVariants: {
        ...variantsMap,
        [colorKey]: { ...current, images: (current.images || []).filter((_, i) => i !== idx) },
      },
    });
  };

  const toggleVariantCustomSizes = (colorKey) => {
    const variantsMap = normalizeColorVariantsMap(product.colorVariants);
    const current = variantsMap[colorKey] || { images: [] };
    if (Array.isArray(current.sizes) && current.sizes.length) {
      const next = { ...current };
      delete next.sizes;
      onChange({ ...product, colorVariants: { ...variantsMap, [colorKey]: next } });
    } else {
      onChange({
        ...product,
        colorVariants: {
          ...variantsMap,
          [colorKey]: { ...current, sizes: sizeRows.map((row) => ({ ...row })) },
        },
      });
    }
  };

  const updateVariantSizeRow = (colorKey, sizeLabel, patch) => {
    const variantsMap = normalizeColorVariantsMap(product.colorVariants);
    const current = variantsMap[colorKey] || { images: [] };
    const baseRows = buildSizeRows(product.sizeType, product.rangeStart, product.rangeEnd, current.sizes || sizeRows);
    const nextRows = baseRows.map((row) => {
      if (row.size !== sizeLabel) return row;
      const merged = { ...row, ...patch };
      const kurudu = Math.max(0, Number(merged.kuruduStock) || 0);
      const orozo = Math.max(0, Number(merged.orozoStock) || 0);
      return { ...merged, kuruduStock: kurudu, orozoStock: orozo, stock: kurudu + orozo };
    });
    onChange({
      ...product,
      colorVariants: {
        ...variantsMap,
        [colorKey]: { ...current, sizes: nextRows },
      },
    });
  };

  const queueVariantFile = (colorKey, file) => {
    if (!file) return;
    setVariantFiles((cur) => ({
      ...cur,
      [colorKey]: [...(cur[colorKey] || []), file],
    }));
  };

  const removeQueuedVariantFile = (colorKey, idx) => {
    setVariantFiles((cur) => ({
      ...cur,
      [colorKey]: (cur[colorKey] || []).filter((_, i) => i !== idx),
    }));
  };

  return (
    <form onSubmit={(event) => onSubmit(event, imageFile, variantFiles)} className="mt-5 grid gap-3 border border-cobalt bg-panel p-5 sm:grid-cols-2">
      <h2 className="display text-xl sm:col-span-2">{creating ? 'Add product' : `Edit ${product.name}`}</h2>
      <label className="label">Product name<input required minLength="2" maxLength="120" className="field mt-2" value={product.name} onChange={set('name')} /></label>
      <label className="label">Category
        <select className="field mt-2" value={product.category} onChange={setCategory}>
          {['clothing', 'shoes', 'bags', 'accessories'].map((category) => <option key={category} value={category}>{category}</option>)}
        </select>
      </label>
      <label className="label">Price (NGN)<input required type="number" min="0" step="1" className="field mt-2" value={product.price} onChange={set('price')} /></label>
      <label className="label">Compare-at price (optional)<input type="number" min="0" step="1" className="field mt-2" value={product.compareAt ?? ''} onChange={set('compareAt')} /></label>
      <label className="label">Stock status
        <select className="field mt-2" value={product.stock} onChange={set('stock')}>
          <option value="in">In stock</option><option value="low">Low stock</option><option value="out">Out of stock</option>
        </select>
      </label>
      <label className="label">Size type
        <select className="field mt-2" value={product.sizeType} onChange={(e) => {
          const nextType = e.target.value;
          onChange({
            ...product,
            sizeType: nextType,
            sizes: buildSizeRows(nextType, product.rangeStart, product.rangeEnd, product.sizes),
          });
        }}>
          <option value="alpha">Alpha (S–XXL)</option><option value="waist">Waist sizes</option>
          <option value="shoe">EU shoe sizes</option><option value="belt">Belt sizes</option><option value="one">One size</option>
        </select>
      </label>
      {product.sizeType === 'shoe' && (
        <>
          <label className="label">First EU size<input required type="number" min="1" max="99" className="field mt-2" value={product.rangeStart} onChange={set('rangeStart')} /></label>
          <label className="label">Last EU size<input required type="number" min="2" max="100" className="field mt-2" value={product.rangeEnd} onChange={set('rangeEnd')} /></label>
        </>
      )}

      {/* Per-size quantities & 2-hour instant pickup per store */}
      <div className="space-y-2 border border-line bg-ink/40 p-4 sm:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="label text-accent">Size inventory &amp; 2-hour instant pickup</p>
            <p className="mt-0.5 text-[11px] text-muted">Set quantity per store (0 = out of stock) and mark sizes ready for 2-hour pickup.</p>
          </div>
          <div className="flex gap-2">
            <button type="button" className="btn-line !py-1 !px-2.5 !text-[10px]" onClick={() => setAllSizesQty(5)}>Set all to 5</button>
            <button type="button" className="btn-line !py-1 !px-2.5 !text-[10px]" onClick={() => setAllSizesQty(0)}>Set all to 0</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[10px] uppercase tracking-wider text-muted">
              <tr>
                <th className="py-2 pr-3">Size</th>
                <th className="py-2 pr-3">Kurudu qty</th>
                <th className="py-2 pr-3">Orozo qty</th>
                <th className="py-2 pr-3">Total</th>
                <th className="py-2">2-hr Pickup</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {sizeRows.map((row) => (
                <tr key={row.size}>
                  <td className="py-2 pr-3 font-bold text-white">{row.size}</td>
                  <td className="py-2 pr-3">
                    <input
                      type="number"
                      min="0"
                      className="field !w-20 !py-1 text-xs"
                      aria-label={`Kurudu quantity for size ${row.size}`}
                      value={row.kuruduStock}
                      onChange={(e) => updateSizeRow(row.size, { kuruduStock: e.target.value })}
                    />
                  </td>
                  <td className="py-2 pr-3">
                    <input
                      type="number"
                      min="0"
                      className="field !w-20 !py-1 text-xs"
                      aria-label={`Orozo quantity for size ${row.size}`}
                      value={row.orozoStock}
                      onChange={(e) => updateSizeRow(row.size, { orozoStock: e.target.value })}
                    />
                  </td>
                  <td className={`py-2 pr-3 font-semibold ${row.stock < 1 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {row.stock < 1 ? 'Out' : row.stock}
                  </td>
                  <td className="py-2">
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-neutral-300">
                      <input
                        type="checkbox"
                        className="accent-[#ff7a1a]"
                        checked={Boolean(row.pickup2h)}
                        onChange={(e) => updateSizeRow(row.size, { pickup2h: e.target.checked })}
                      />
                      Ready
                    </label>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <label className="label">Product label<input maxLength="80" className="field mt-2" value={product.kicker} onChange={set('kicker')} /></label>
      <label className="label">Materials / specification<input maxLength="200" className="field mt-2" value={product.spec} onChange={set('spec')} /></label>
      <div className="space-y-2.5 sm:col-span-2">
        <label className="label block">
          Colors (select presets or type any color name, comma-separated)
          <input
            required
            className="field mt-2"
            placeholder="black, cream, camo, burgundy"
            value={Array.isArray(product.colors) ? product.colors.join(', ') : product.colors}
            onChange={set('colors')}
          />
        </label>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Product colors">
          {COLOR_PRESETS.map(([name, hex]) => {
            const active = selectedColors.some((c) => c.toLowerCase() === name || c.toLowerCase() === hex);
            return (
              <button
                key={name}
                type="button"
                aria-pressed={active}
                onClick={() => toggleColor(name)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${active ? '!border-accent !bg-accent/20 text-white' : 'text-neutral-300 hover:text-white'}`}
              >
                <span className="h-2.5 w-2.5 rounded-full border border-white/25" style={{ background: hex }} aria-hidden="true" />
                {name}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            className="field !w-auto min-w-[200px] flex-1 !py-1.5 text-xs"
            placeholder="Add color name (e.g. ecru, rust, olive)"
            value={customColor}
            onChange={(event) => setCustomColor(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                addCustomColor();
              }
            }}
          />
          <button type="button" className="btn-line !py-1.5 !px-3" onClick={addCustomColor}>Add color</button>
        </div>
        {selectedColors.length > 0 && (
          <div className="space-y-3 pt-1">
            {selectedColors.map((color) => {
              const key = color.toLowerCase();
              const swatch = PRESET_HEX[key] || (/^#[0-9a-f]{3,8}$/i.test(color) ? color : null);
              const variantsMap = normalizeColorVariantsMap(product.colorVariants);
              const variant = variantsMap[key] || { images: [] };
              const hasCustomSizes = Array.isArray(variant.sizes) && variant.sizes.length > 0;
              const variantSizeRows = hasCustomSizes ? buildSizeRows(product.sizeType, product.rangeStart, product.rangeEnd, variant.sizes) : [];
              const queuedFiles = variantFiles[key] || [];
              return (
                <div key={color} className="border border-line bg-ink/40 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-bold uppercase text-white">
                      {swatch && <span className="h-3 w-3 rounded-full border border-white/25" style={{ background: swatch }} aria-hidden="true" />}
                      {color} pictures &amp; stock
                    </span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => toggleVariantCustomSizes(key)}
                        className="text-xs text-accent underline"
                      >
                        {hasCustomSizes ? 'Use shared size stock' : 'Set stock for this color'}
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${color}`}
                        onClick={() => {
                          updateColors(selectedColors.filter((c) => c !== color));
                          setVariantFiles((cur) => {
                            const next = { ...cur };
                            delete next[key];
                            return next;
                          });
                        }}
                        className="text-xs text-rose-400 underline"
                      >
                        Remove color
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <input
                      type="url"
                      className="field min-w-[200px] flex-1 !py-1.5 text-xs"
                      placeholder={`Paste image URL for ${color}`}
                      value={variantUrlInputs[key] || ''}
                      onChange={(e) => setVariantUrlInputs((cur) => ({ ...cur, [key]: e.target.value }))}
                    />
                    <button type="button" className="btn-line !py-1.5 !px-3" onClick={() => addVariantImageUrl(key)}>Add URL</button>
                    <label className="btn-line cursor-pointer !py-1.5 !px-3">
                      Upload photo
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = '';
                          if (f) queueVariantFile(key, f);
                        }}
                      />
                    </label>
                  </div>
                  {(variant.images?.length > 0 || queuedFiles.length > 0) && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(variant.images || []).map((imgUrl, idx) => (
                        <div key={`${imgUrl}-${idx}`} className="relative border border-line bg-panel p-1">
                          <img src={imageSource(imgUrl)} alt={`${color} ${idx + 1}`} className="h-14 w-14 object-cover" />
                          <button
                            type="button"
                            aria-label="Remove image"
                            onClick={() => removeVariantImage(key, idx)}
                            className="absolute -right-1.5 -top-1.5 grid h-4 w-4 place-items-center rounded-full bg-rose-600 text-[10px] text-white"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                      {queuedFiles.map((file, idx) => (
                        <span key={`${file.name}-${idx}`} className="inline-flex items-center gap-1.5 border border-accent/40 bg-accent/10 px-2 py-1 text-[11px] text-accent">
                          Queued: {file.name}
                          <button
                            type="button"
                            aria-label={`Remove queued file ${file.name}`}
                            onClick={() => removeQueuedVariantFile(key, idx)}
                            className="text-rose-400 hover:text-rose-300"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                  {hasCustomSizes && (
                    <div className="mt-3 overflow-x-auto border-t border-line/60 pt-2">
                      <table className="w-full text-left text-xs">
                        <thead className="text-[10px] uppercase tracking-wider text-muted">
                          <tr>
                            <th className="py-1 pr-2">Size</th>
                            <th className="py-1 pr-2">Kurudu qty</th>
                            <th className="py-1 pr-2">Orozo qty</th>
                            <th className="py-1 pr-2">Total</th>
                            <th className="py-1">2-hr Pickup</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line/40">
                          {variantSizeRows.map((row) => (
                            <tr key={`${key}-${row.size}`}>
                              <td className="py-1 pr-2 font-bold text-white">{row.size}</td>
                              <td className="py-1 pr-2">
                                <input
                                  type="number"
                                  min="0"
                                  className="field !w-16 !py-1 text-xs"
                                  aria-label={`${color} Kurudu quantity for size ${row.size}`}
                                  value={row.kuruduStock}
                                  onChange={(e) => updateVariantSizeRow(key, row.size, { kuruduStock: e.target.value })}
                                />
                              </td>
                              <td className="py-1 pr-2">
                                <input
                                  type="number"
                                  min="0"
                                  className="field !w-16 !py-1 text-xs"
                                  aria-label={`${color} Orozo quantity for size ${row.size}`}
                                  value={row.orozoStock}
                                  onChange={(e) => updateVariantSizeRow(key, row.size, { orozoStock: e.target.value })}
                                />
                              </td>
                              <td className={`py-1 pr-2 font-semibold ${row.stock < 1 ? 'text-rose-400' : 'text-emerald-400'}`}>
                                {row.stock < 1 ? 'Out' : row.stock}
                              </td>
                              <td className="py-1">
                                <label className="inline-flex items-center gap-1 text-[11px] text-neutral-300">
                                  <input
                                    type="checkbox"
                                    className="accent-[#ff7a1a]"
                                    checked={Boolean(row.pickup2h)}
                                    onChange={(e) => updateVariantSizeRow(key, row.size, { pickup2h: e.target.checked })}
                                  />
                                  Ready
                                </label>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
      <ImageField imageUrl={product.image_url} onUrlChange={(image_url) => onChange({ ...product, image_url })} onImageFileChange={onImageFileChange} disabled={saving} />
      <label className="label sm:col-span-2">Product details<textarea rows="4" maxLength="1000" className="field mt-2" placeholder="Describe fabric, fit, care, or notable features." value={product.blurb} onChange={set('blurb')} /></label>
      <div className="flex gap-2 sm:col-span-2">
        <button className="btn-cobalt" disabled={saving}>{saving ? 'Saving…' : creating ? 'Add product' : 'Save product'}</button>
        <button type="button" className="btn-line" disabled={saving} onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

function UpdateForm({ update, creating, saving, imageFile, onImageFileChange, onChange, onSubmit, onCancel }) {
  const set = (field) => (event) => onChange({ ...update, [field]: event.target.value });
  return (
    <form onSubmit={(event) => onSubmit(event, imageFile)} className="mt-5 grid gap-3 border border-cobalt bg-panel p-5 sm:grid-cols-2">
      <h2 className="display text-xl sm:col-span-2">{creating ? 'Add latest update' : 'Edit latest update'}</h2>
      <label className="label sm:col-span-2">Title<input required minLength="2" maxLength="120" className="field mt-2" value={update.title} onChange={set('title')} disabled={saving} /></label>
      <label className="label sm:col-span-2">Update<textarea required minLength="2" maxLength="3000" rows="5" className="field mt-2" value={update.body} onChange={set('body')} disabled={saving} /></label>
      <ImageField imageUrl={update.image_url} onUrlChange={(image_url) => onChange({ ...update, image_url })} onImageFileChange={onImageFileChange} disabled={saving} />
      {imageFile && <p className="text-xs text-muted sm:col-span-2">Selected: {imageFile.name}</p>}
      <div className="flex gap-2 sm:col-span-2">
        <button className="btn-cobalt" disabled={saving}>{saving ? 'Saving…' : creating ? 'Publish update' : 'Save update'}</button>
        <button type="button" className="btn-line" disabled={saving} onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

function OrderTrackingForm({ order, onSave, onContact, onVerifyPayment, onConfirmPayment, paymentBusy }) {
  const [status, setStatus] = useState(order.status);
  const [location, setLocation] = useState(order.tracking?.location?.label || '');
  const [eta, setEta] = useState(toDateTimeInput(order.tracking?.eta));
  const [note, setNote] = useState(order.tracking?.note || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setStatus(order.status);
    setLocation(order.tracking?.location?.label || '');
    setEta(toDateTimeInput(order.tracking?.eta));
    setNote(order.tracking?.note || '');
  }, [order]);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await onSave(order.orderNo, {
        status,
        location: location.trim() ? { label: location.trim() } : null,
        eta: eta ? new Date(eta).toISOString() : null,
        note: note.trim() || null,
      });
    } finally {
      setSaving(false);
    }
  };

  const quickMove = async (nextStatus) => {
    setSaving(true);
    try {
      await onSave(order.orderNo, {
        status: nextStatus,
        location: location.trim() ? { label: location.trim() } : null,
        eta: eta ? new Date(eta).toISOString() : null,
        note: note.trim() || null,
      });
    } finally {
      setSaving(false);
    }
  };

  const items = Array.isArray(order.items) ? order.items : [];
  const itemCount = items.reduce((sum, item) => sum + (Number(item.qty) || 1), 0);
  const fullAddress = [order.customer?.address, order.customer?.city].filter(Boolean).join(', ');
  const isIncoming = ORDER_CATEGORY_MAP.incoming.has(order.status);
  const isTaken = ORDER_CATEGORY_MAP.taken.has(order.status);

  return (
    <article className="border border-line bg-panel p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <b className="text-base">{order.orderNo}</b>
            <span className="border border-line px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-300">
              {order.delivery === 'pickup' ? 'Store pickup' : 'Delivery'}
            </span>
            <span className="border border-line px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-300">
              {order.payment || 'payment'}
            </span>
          </div>
          {order.createdAt && (
            <p className="mt-1 text-xs text-muted">
              Placed {new Date(order.createdAt).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })}
            </p>
          )}
        </div>
        <div className="text-right">
          <span className={`inline-block px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest ${order.status === 'completed' ? 'bg-emerald-500/15 text-emerald-300' : order.status === 'cancelled' ? 'bg-rose-500/15 text-rose-300' : 'bg-accent/15 text-accent'}`}>
            {order.status.replaceAll('_', ' ')}
          </span>
          <p className="mt-1 text-sm font-bold text-white">{naira(order.total)}</p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="border border-line bg-ink/40 p-3.5">
          <p className="label !text-[9px] text-accent">Customer details</p>
          <dl className="mt-2.5 space-y-1.5 text-xs">
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Name</dt>
              <dd className="text-right font-semibold text-neutral-100">{order.customer?.name || '—'}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Phone</dt>
              <dd className="text-right">
                {order.customer?.phone ? (
                  <a href={`tel:${order.customer.phone}`} className="text-accent underline">{order.customer.phone}</a>
                ) : '—'}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Email</dt>
              <dd className="text-right">
                {order.customer?.email ? (
                  <a href={`mailto:${order.customer.email}`} className="text-neutral-200 underline hover:text-accent">{order.customer.email}</a>
                ) : '—'}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Address</dt>
              <dd className="text-right text-neutral-200">
                {fullAddress || (order.delivery === 'pickup' ? `${order.pickupStore === 'orozo' ? 'Orozo' : 'Kurudu'} store pickup` : '—')}
              </dd>
            </div>
            <div className="flex justify-between gap-3 border-t border-line/60 pt-1.5">
              <dt className="text-muted">Codes</dt>
              <dd className="flex flex-wrap items-center justify-end gap-2 text-neutral-200">
                <span>{order.orderNo}</span>
                <CopyTrackingCode trackingId={order.orderNo} label="order code" />
                {order.trackingId && (
                  <>
                    <span>· {order.trackingId}</span>
                    <CopyTrackingCode trackingId={order.trackingId} />
                  </>
                )}
              </dd>
            </div>
          </dl>
        </div>

        <div className="border border-line bg-ink/40 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="label !text-[9px] text-accent">Items ordered ({itemCount})</p>
            <span className="text-xs font-semibold text-white">{naira(order.total)}</span>
          </div>
          {items.length > 0 ? (
            <ul className="mt-2.5 divide-y divide-line/60 text-xs">
              {items.map((item, index) => {
                const qty = Number(item.qty) || 1;
                const unitPrice = Number(item.unitPrice) || 0;
                return (
                  <li key={`${item.slug || item.name}-${index}`} className="flex items-start justify-between gap-3 py-1.5 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="font-semibold text-neutral-100">{item.name}</p>
                      <p className="text-[11px] text-muted">
                        {[item.colorLabel || item.color, item.size ? `Size ${item.size}` : '', `Qty ${qty}`].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-semibold text-neutral-100">{naira(unitPrice * qty)}</p>
                      {qty > 1 && <p className="text-[10px] text-muted">{naira(unitPrice)} each</p>}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-muted">No items listed on this order.</p>
          )}
          {(order.discount > 0 || (order.shipping ?? order.shippingFee) > 0 || order.promoCode) && (
            <div className="mt-2.5 space-y-1 border-t border-line/60 pt-2 text-[11px] text-muted">
              {order.promoCode && <p className="flex justify-between"><span>Promo ({order.promoCode})</span><span>{order.discount ? `-${naira(order.discount)}` : 'Applied'}</span></p>}
              {(order.shipping ?? order.shippingFee) > 0 && <p className="flex justify-between"><span>Delivery fee</span><span>{naira(order.shipping ?? order.shippingFee)}</span></p>}
            </div>
          )}
        </div>
      </div>

      <form className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-2" onSubmit={submit}>
        <label className="label">Status
          <select className="field mt-2" value={status} onChange={(event) => setStatus(event.target.value)}>
            {!STATUSES.includes(order.status) && <option value={order.status} disabled>{order.status.replaceAll('_', ' ')}</option>}
            {STATUSES.map((value) => <option key={value} value={value}>{value.replaceAll('_', ' ')}</option>)}
          </select>
        </label>
        <label className="label">Current location
          <input className="field mt-2" maxLength="120" placeholder="e.g. Abuja dispatch hub" value={location} onChange={(event) => setLocation(event.target.value)} />
        </label>
        <label className="label">Estimated arrival
          <input className="field mt-2" type="datetime-local" value={eta} onChange={(event) => setEta(event.target.value)} />
        </label>
        <label className="label">Customer update
          <input className="field mt-2" maxLength="300" placeholder="Optional delivery note" value={note} onChange={(event) => setNote(event.target.value)} />
        </label>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <button className="btn-cobalt !py-2 !px-4" disabled={saving}>{saving ? 'Saving…' : 'Save tracking update'}</button>
          {isIncoming && (
            <button type="button" className="btn-line !py-2 !px-4" disabled={saving} onClick={() => quickMove('processing')}>
              Mark as taken
            </button>
          )}
          {isTaken && (
            <button type="button" className="btn-line !py-2 !px-4" disabled={saving} onClick={() => quickMove('completed')}>
              Mark as delivered
            </button>
          )}
          <button type="button" className="text-xs text-accent underline" onClick={() => onContact(order)}>Contact customer</button>
          {order.payment === 'paystack' && order.status === 'pending_payment' && (
            <button type="button" className="text-xs text-accent underline disabled:opacity-50" disabled={paymentBusy} onClick={() => onVerifyPayment(order)}>
              {paymentBusy ? 'Checking Paystack…' : 'Verify Paystack payment'}
            </button>
          )}
          {order.payment === 'store' && order.status === 'awaiting_store_payment' && (
            <button type="button" className="text-xs text-accent underline disabled:opacity-50" disabled={paymentBusy} onClick={() => onConfirmPayment(order)}>
              {paymentBusy ? 'Confirming…' : 'Confirm store payment'}
            </button>
          )}
        </div>
      </form>
    </article>
  );
}

export default function Admin() {
  const { user, signIn, signOut } = useAuth();
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [products, setProducts] = useState([]);
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('all');
  const [updates, setUpdates] = useState([]);
  const [updatesError, setUpdatesError] = useState('');
  const [orders, setOrders] = useState([]);
  const [orderTab, setOrderTab] = useState('incoming');
  const [selected, setSelected] = useState(null);
  const [selectedUpdate, setSelectedUpdate] = useState(null);
  const [creating, setCreating] = useState(false);
  const [creatingUpdate, setCreatingUpdate] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [savingUpdate, setSavingUpdate] = useState(false);
  const [productImageFile, setProductImageFile] = useState(null);
  const [updateImageFile, setUpdateImageFile] = useState(null);
  const [paymentAction, setPaymentAction] = useState('');
  const [message, setMessage] = useState({ email: '', subject: '', body: '' });
  const [state, setState] = useState({ loading: false, error: '', notice: '' });

  const load = async () => {
    setState({ loading: true, error: '', notice: '' });
    setUpdatesError('');
    const [productResult, orderResult, updateResult] = await Promise.allSettled([
      getAdminProducts(), getAdminOrders(), getAdminUpdates(),
    ]);
    const productData = productResult.status === 'fulfilled' ? productResult.value : null;
    const orderData = orderResult.status === 'fulfilled' ? orderResult.value : null;
    const updateData = updateResult.status === 'fulfilled' ? updateResult.value : null;
    const productList = Array.isArray(productData) ? productData : productData?.products;
    const orderList = Array.isArray(orderData) ? orderData : orderData?.orders;
    const updateList = Array.isArray(updateData) ? updateData : updateData?.updates;
    const productError = productResult.status === 'rejected'
      ? `Products: ${productResult.reason.message}`
      : Array.isArray(productList) ? '' : 'Products: the admin API returned an unexpected response.';
    const orderError = orderResult.status === 'rejected'
      ? `Orders: ${orderResult.reason.message}`
      : Array.isArray(orderList) ? '' : 'Orders: the admin API returned an unexpected response.';
    const updateError = updateResult.status === 'rejected'
      ? updateResult.reason.message
      : Array.isArray(updateList) ? '' : 'The admin API returned an unexpected updates response.';
    if (Array.isArray(productList)) setProducts(productList);
    if (Array.isArray(orderList)) setOrders(orderList);
    if (Array.isArray(updateList)) setUpdates(updateList);
    setUpdatesError(updateError);
    const authFailure = [productResult, orderResult, updateResult].some((result) => (
      result.status === 'rejected' && [401, 403].includes(result.reason.status)
    ));
    if (authFailure) {
      signOut();
    }
    setState({ loading: false, error: [productError, orderError].filter(Boolean).join(' '), notice: '' });
  };
  useEffect(() => { if (user?.role === 'admin') load(); }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const submitSignIn = async (event) => {
    event.preventDefault();
    setState({ loading: true, error: '', notice: '' });
    try {
      const signedInUser = await signIn(credentials);
      setCredentials((current) => ({ ...current, password: '' }));
      if (signedInUser.role !== 'admin') {
        signOut();
        setState({ loading: false, error: 'This account does not have admin access.', notice: '' });
        return;
      }
      setState({ loading: true, error: '', notice: '' });
    } catch (error) {
      setState({ loading: false, error: error.message, notice: '' });
    }
  };

  const editProduct = (product) => {
    setSelected({
      ...product,
      price: product.price ?? '',
      compareAt: product.compareAt ?? '',
      image_url: product.image_url || '',
      colors: Array.isArray(product.colors) ? product.colors.join(', ') : product.colors || 'black',
      colorVariants: normalizeColorVariantsMap(product.colorVariants),
      rangeStart: product.rangeStart || 36,
      rangeEnd: product.rangeEnd || 46,
    });
    setProductImageFile(null);
    setCreating(false);
  };
  const saveProduct = async (event, imageFile, variantFiles = {}) => {
    event.preventDefault();
    setSavingProduct(true);
    setState((current) => ({ ...current, error: '', notice: '' }));
    try {
      const uploaded = imageFile ? await uploadAdminImage(imageFile) : null;
      const nextColorVariants = normalizeColorVariantsMap(selected.colorVariants);
      for (const [colorKey, files] of Object.entries(variantFiles || {})) {
        if (!Array.isArray(files) || files.length === 0) continue;
        const uploadedUrls = [];
        for (const f of files) {
          const res = await uploadAdminImage(f);
          if (res?.image_url) uploadedUrls.push(res.image_url);
        }
        const existing = nextColorVariants[colorKey] || { images: [] };
        nextColorVariants[colorKey] = {
          ...existing,
          images: [...(existing.images || []), ...uploadedUrls],
        };
      }
      const payload = productPayload({
        ...selected,
        image_url: uploaded?.image_url || selected.image_url,
        colorVariants: nextColorVariants,
      });
      const result = creating
        ? await createAdminProduct(payload)
        : await updateAdminProduct(selected.slug, payload);
      const product = result.product || result;
      setProducts((current) => creating
        ? [product, ...current]
        : current.map((item) => item.slug === product.slug ? product : item));
      setSelected(null);
      setCreating(false);
      setProductImageFile(null);
      setState((current) => ({ ...current, error: '', notice: creating ? 'Product added.' : 'Product updated.' }));
    } catch (error) { setState((current) => ({ ...current, error: error.message })); }
    finally { setSavingProduct(false); }
  };
  const editUpdate = (update) => {
    setSelectedUpdate({ ...update });
    setUpdateImageFile(null);
    setCreatingUpdate(false);
  };
  const saveUpdate = async (event, imageFile) => {
    event.preventDefault();
    setSavingUpdate(true);
    setState((current) => ({ ...current, error: '', notice: '' }));
    try {
      const uploaded = imageFile ? await uploadAdminImage(imageFile) : null;
      const payload = {
        title: selectedUpdate.title,
        body: selectedUpdate.body,
        image_url: uploaded?.image_url || selectedUpdate.image_url || null,
      };
      const result = creatingUpdate
        ? await createAdminUpdate(payload)
        : await updateAdminUpdate(selectedUpdate.id, payload);
      const update = result.update || result;
      setUpdates((current) => [update, ...current.filter((item) => item.id !== update.id)]);
      setUpdatesError('');
      setSelectedUpdate(null);
      setCreatingUpdate(false);
      setUpdateImageFile(null);
      setState((current) => ({ ...current, error: '', notice: creatingUpdate ? 'Update published.' : 'Update saved.' }));
    } catch (error) { setState((current) => ({ ...current, error: error.message })); }
    finally { setSavingUpdate(false); }
  };
  const removeUpdate = async (update) => {
    if (!window.confirm(`Remove "${update.title}" from the storefront?`)) return;
    try {
      await deleteAdminUpdate(update.id);
      setUpdates((current) => current.filter((item) => item.id !== update.id));
      setUpdatesError('');
      if (selectedUpdate?.id === update.id) setSelectedUpdate(null);
      setState((current) => ({ ...current, error: '', notice: 'Update removed.' }));
    } catch (error) { setState((current) => ({ ...current, error: error.message })); }
  };
  const archiveProduct = async (product) => {
    if (!window.confirm(`Remove "${product.name}" from the storefront?`)) return;
    try {
      await deleteAdminProduct(product.slug);
      setProducts((current) => current.filter((item) => item.slug !== product.slug));
      if (selected?.slug === product.slug) setSelected(null);
      setState((current) => ({ ...current, error: '', notice: 'Product removed from the storefront.' }));
    } catch (error) { setState((current) => ({ ...current, error: error.message })); }
  };
  const acknowledge = async (orderNo, update) => {
    setState((current) => ({ ...current, error: '', notice: '' }));
    try {
      const data = await updateAdminOrderStatus(orderNo, update);
      setOrders((current) => current.map((order) => order.orderNo === orderNo ? data : order));
      setState((current) => ({ ...current, error: '', notice: 'Tracking update saved.' }));
    } catch (error) { setState((current) => ({ ...current, error: error.message })); }
  };
  const resolvePayment = async (order, method) => {
    const action = `${order.orderNo}:${method}`;
    setPaymentAction(action);
    setState((current) => ({ ...current, error: '', notice: '' }));
    try {
      const result = method === 'paystack'
        ? await verifyAdminOrderPayment(order.orderNo)
        : await confirmStorePayment(order.orderNo);
      const refreshedOrders = await getAdminOrders();
      setOrders(Array.isArray(refreshedOrders) ? refreshedOrders : (refreshedOrders?.orders || []));
      setState((current) => ({
        ...current,
        error: '',
        notice: result.status === 'paid' ? 'Payment confirmed; the order can now be fulfilled.' : 'Paystack has not confirmed this payment yet.',
      }));
    } catch (error) { setState((current) => ({ ...current, error: error.message })); }
    finally { setPaymentAction(''); }
  };
  const contactOrder = (order) => setMessage({
    email: order.customer?.email || '',
    subject: `Update on order ${order.orderNo}`,
    body: `Hello ${order.customer?.name || 'there'},\n\nHere is an update on your Ranktel order ${order.orderNo} (${order.trackingId || 'tracking code pending'}).`,
  });
  const send = async (event) => {
    event.preventDefault();
    try {
      await sendAdminMessage({ email: message.email, subject: message.subject, message: message.body });
      window.location.href = `mailto:${message.email}?subject=${encodeURIComponent(message.subject)}&body=${encodeURIComponent(message.body)}`;
      setMessage({ email: '', subject: '', body: '' });
      setState((current) => ({ ...current, notice: 'Message queued and email composer opened.' }));
    } catch (error) { setState((current) => ({ ...current, error: error.message })); }
  };

  if (user?.role !== 'admin') return (
    <main className="wrap min-h-[calc(100vh-10rem)] py-16">
      <Seo title="Admin Sign In | Ranktel Collection" description="Ranktel Collection administration portal." path="/admin" noindex />
      <p className="eyebrow">Ranktel operations</p><h1 className="display mt-3 text-4xl">Admin sign in</h1>
      {user && <p className="mt-4 text-sm text-muted">This account is not an administrator. Sign in with an admin account.</p>}
      <form className="mt-8 grid max-w-md gap-4" onSubmit={submitSignIn}>
        <label className="label">Email address<input required type="email" autoComplete="username" className="field mt-2" value={credentials.email} onChange={(event) => setCredentials({ ...credentials, email: event.target.value })} /></label>
        <label className="label">Password<input required type="password" autoComplete="current-password" className="field mt-2" value={credentials.password} onChange={(event) => setCredentials({ ...credentials, password: event.target.value })} /></label>
        <button className="btn-cobalt w-fit" disabled={state.loading}>{state.loading ? 'Signing in…' : 'Sign in'}</button>
      </form>
      {state.error && <p role="alert" className="mt-4 text-sm text-rose-400">{state.error}</p>}
    </main>
  );

  return (
    <main className="wrap py-12">
      <Seo title="Admin Control | Ranktel Collection" description="Ranktel Collection administration portal." path="/admin" noindex />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Ranktel operations</p><h1 className="display mt-3 text-4xl">Admin control</h1></div>
        <div className="flex flex-wrap gap-2">
          <a className="btn-line" href={`${INVENTORY_APP_URL}/admin`} target="_blank" rel="noreferrer">Open inventory admin</a>
          <a className="btn-line" href={`${INVENTORY_APP_URL}/staff`} target="_blank" rel="noreferrer">Open staff orders</a>
          <button className="btn-line" onClick={load} disabled={state.loading}>{state.loading ? 'Refreshing…' : 'Refresh admin data'}</button>
          <button className="btn-line" onClick={() => { signOut(); setState({ loading: false, error: '', notice: '' }); }}>Sign out</button>
        </div>
      </div>
      {state.notice && <p className="mt-5 text-sm text-emerald-400">{state.notice}</p>}
      {state.error && <p className="mt-5 text-sm text-rose-400">{state.error}</p>}
      <section className="mt-8 border border-cobalt bg-panel p-5">
        <p className="label">Inventory &amp; fulfillment</p>
        <p className="mt-2 max-w-3xl text-sm text-muted">Manage the Ranktel storefront catalogue and customer orders here. The connected inventory and staff tools remain available for warehouse operations.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a className="btn-cobalt" href={`${INVENTORY_APP_URL}/admin/products`} target="_blank" rel="noreferrer">Manage products</a>
          <a className="btn-line" href={`${INVENTORY_APP_URL}/staff`} target="_blank" rel="noreferrer">Process incoming orders</a>
        </div>
      </section>
      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="label">Products ({products.length})</p>
          <button className="btn-cobalt" onClick={() => { setSelected({ ...EMPTY_PRODUCT }); setProductImageFile(null); setCreating(true); }}>Add product</button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <input
            type="search"
            className="field min-w-[220px] flex-1"
            placeholder="Search products by name, category, color, or details…"
            aria-label="Search admin products"
            value={productSearch}
            onChange={(event) => setProductSearch(event.target.value)}
          />
          <select
            aria-label="Filter products by category"
            className="field !w-auto"
            value={productCategoryFilter}
            onChange={(event) => setProductCategoryFilter(event.target.value)}
          >
            <option value="all">All categories</option>
            {['clothing', 'shoes', 'bags', 'accessories', 'sale'].map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
          {(productSearch || productCategoryFilter !== 'all') && (
            <button
              type="button"
              className="btn-line !py-2 !px-3"
              onClick={() => { setProductSearch(''); setProductCategoryFilter('all'); }}
            >
              Clear
            </button>
          )}
        </div>
        {(() => {
          const query = productSearch.trim().toLowerCase();
          const filteredProducts = products.filter((product) => {
            if (productCategoryFilter !== 'all' && String(product.category || '').toLowerCase() !== productCategoryFilter) {
              return false;
            }
            if (!query) return true;
            const colorsText = Array.isArray(product.colors) ? product.colors.join(' ') : product.colors;
            const haystack = [
              product.name,
              product.category,
              product.kicker,
              product.spec,
              product.blurb,
              product.slug,
              colorsText,
            ].filter(Boolean).join(' ').toLowerCase();
            return query.split(/\s+/).filter(Boolean).every((token) => haystack.includes(token));
          });
          return (
            <>
              {(productSearch || productCategoryFilter !== 'all') && (
                <p className="mt-2 text-xs text-muted">Showing {filteredProducts.length} of {products.length} products</p>
              )}
              <div className="mt-3 overflow-x-auto border border-line">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="bg-panel2 text-xs uppercase tracking-wider text-muted"><tr><th className="p-3">Product</th><th className="p-3">Category / sizes</th><th className="p-3">Price</th><th className="p-3">Stock state</th><th className="p-3">Details</th><th className="p-3" /></tr></thead>
                  <tbody>{filteredProducts.map((product) => {
                    const colorList = parseColors(product.colors);
                    return (
                      <tr key={product.slug} className="border-t border-line">
                        <td className="p-3"><b>{product.name}</b><p className="mt-1 text-xs text-muted">{product.kicker}</p></td>
                        <td className="p-3 text-muted">{product.category} · {product.sizeType}{product.sizeType === 'shoe' ? ` ${product.rangeStart}–${product.rangeEnd}` : ''}</td>
                        <td className="p-3">{naira(product.price)}{product.compareAt && <p className="text-xs text-muted line-through">{naira(product.compareAt)}</p>}</td>
                        <td className="p-3">{product.stock || 'in'}</td>
                        <td className="max-w-xs p-3 text-xs text-muted">
                          {product.spec && <p>{product.spec}</p>}
                          {product.blurb && <p className="mt-1">{product.blurb}</p>}
                          {!product.spec && !product.blurb && <p>—</p>}
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <span>Colors:</span>
                            {colorList.map((color) => {
                              const swatch = PRESET_HEX[color.toLowerCase()] || (/^#[0-9a-f]{3,8}$/i.test(color) ? color : null);
                              return (
                                <span key={color} className="inline-flex items-center gap-1 border border-line px-1.5 py-0.5 text-[10px] text-neutral-200">
                                  {swatch && <span className="h-2 w-2 rounded-full border border-white/20" style={{ background: swatch }} aria-hidden="true" />}
                                  {color}
                                </span>
                              );
                            })}
                          </div>
                        </td>
                        <td className="p-3 text-right"><div className="flex justify-end gap-3"><button className="text-accent underline" onClick={() => editProduct(product)}>Edit</button><button className="text-rose-400 underline" onClick={() => archiveProduct(product)}>Remove</button></div></td>
                      </tr>
                    );
                  })}</tbody>
                </table>
                {!filteredProducts.length && !state.loading && (
                  <p className="p-4 text-sm text-muted">
                    {products.length ? 'No products match your search.' : 'No products in the catalogue.'}
                  </p>
                )}
              </div>
            </>
          );
        })()}
      </section>
      {selected && <ProductForm key={creating ? 'new-product' : selected.slug} product={selected} creating={creating} saving={savingProduct} imageFile={productImageFile} onImageFileChange={setProductImageFile} onChange={setSelected} onSubmit={saveProduct} onCancel={() => { setSelected(null); setCreating(false); setProductImageFile(null); }} />}
      <section className="mt-12">
        <div className="flex items-center justify-between gap-3"><p className="label">Latest updates</p><button className="btn-cobalt" onClick={() => { setSelectedUpdate({ ...EMPTY_UPDATE }); setUpdateImageFile(null); setCreatingUpdate(true); }}>Add update</button></div>
        {updatesError && <p role="alert" className="mt-3 text-sm text-rose-400">Updates could not be loaded: {updatesError}</p>}
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {updates.map((update) => (
            <article key={update.id} className="flex gap-4 border border-line bg-panel p-4">
              {update.image_url && <img src={imageSource(update.image_url)} alt="" className="h-24 w-24 shrink-0 object-cover" />}
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold">{update.title}</h3>
                <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm text-muted">{update.body}</p>
                <div className="mt-3 flex gap-4 text-sm">
                  <button className="text-accent underline" onClick={() => editUpdate(update)}>Edit</button>
                  <button className="text-rose-400 underline" onClick={() => removeUpdate(update)}>Remove</button>
                </div>
              </div>
            </article>
          ))}
          {!updates.length && !updatesError && <p className="text-sm text-muted md:col-span-2">No updates published yet.</p>}
        </div>
      </section>
      {selectedUpdate && <UpdateForm key={creatingUpdate ? 'new-update' : selectedUpdate.id} update={selectedUpdate} creating={creatingUpdate} saving={savingUpdate} imageFile={updateImageFile} onImageFileChange={setUpdateImageFile} onChange={setSelectedUpdate} onSubmit={saveUpdate} onCancel={() => { setSelectedUpdate(null); setCreatingUpdate(false); setUpdateImageFile(null); }} />}
      <section className="mt-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="label">Orders &amp; live tracking updates</p>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Order categories">
            {ORDER_TABS.map(([key, label]) => {
              const count = key === 'all'
                ? orders.length
                : orders.filter((order) => ORDER_CATEGORY_MAP[key]?.has(order.status)).length;
              const active = orderTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setOrderTab(key)}
                  className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] ${active ? '!border-cobalt !bg-cobalt text-white' : 'text-neutral-300 hover:text-white'}`}
                >
                  {label} ({count})
                </button>
              );
            })}
          </div>
        </div>
        {state.loading ? <Loader label="Loading orders…" className="mt-4" /> : (() => {
          const visibleOrders = orderTab === 'all'
            ? orders
            : orders.filter((order) => ORDER_CATEGORY_MAP[orderTab]?.has(order.status));
          return (
            <div className="mt-4 space-y-4">
              {visibleOrders.map((order) => (
                <OrderTrackingForm
                  key={order.orderNo}
                  order={order}
                  onSave={acknowledge}
                  onContact={contactOrder}
                  onVerifyPayment={(item) => resolvePayment(item, 'paystack')}
                  onConfirmPayment={(item) => resolvePayment(item, 'store')}
                  paymentBusy={paymentAction.startsWith(`${order.orderNo}:`)}
                />
              ))}
              {!visibleOrders.length && (
                <p className="border border-line bg-panel p-5 text-sm text-muted">
                  {orders.length
                    ? `No ${ORDER_TABS.find(([key]) => key === orderTab)?.[1].toLowerCase() || 'orders'} right now.`
                    : 'No orders to display.'}
                </p>
              )}
            </div>
          );
        })()}
      </section>
      <section className="mt-12 max-w-2xl"><p className="label">Customer outreach</p><form onSubmit={send} className="mt-3 space-y-3 border border-line bg-panel p-5"><input required type="email" className="field" placeholder="Customer email" value={message.email} onChange={(e) => setMessage({ ...message, email: e.target.value })} /><input required className="field" placeholder="Subject" value={message.subject} onChange={(e) => setMessage({ ...message, subject: e.target.value })} /><textarea required rows="5" className="field" placeholder="Message" value={message.body} onChange={(e) => setMessage({ ...message, body: e.target.value })} /><button className="btn-cobalt">Reach out to customer</button></form></section>
      <section className="mt-12">
        <p className="label">Policy drafts — admin review only</p>
        <p className="mt-2 text-sm text-muted">These draft terms are not published to customers. Confirm the bracketed business details and approve the wording before adding public policy links.</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {Object.entries(STORE_POLICY_DRAFT).map(([category, policies]) => (
            <article key={category} className="border border-line bg-panel p-4">
              <h3 className="font-semibold capitalize">{category}</h3>
              <ul className="mt-3 space-y-3 text-sm text-muted">
                {policies.map((policy) => <li key={policy.title}><b className="text-neutral-200">{policy.title}</b><p className="mt-1 whitespace-pre-line">{policy.body}</p></li>)}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
