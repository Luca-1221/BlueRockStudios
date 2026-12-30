import { CATEGORIES } from '../../data/catalog';
import { getShop } from '../../lib/store';
import { money } from '../../lib/cart';
import { addDrop, change, save } from './actions';
export default async function Admin({ searchParams }: { searchParams: Promise<{ edit?: string; message?: string }> }) {
  const { edit, message } = await searchParams;
  const { pieces, drops } = await getShop();
  const p = pieces.find(x => x.sku === edit);
  const field = (name: string, label: string, value?: string | number, type = 'text') =>
    <label>{label}<input name={name} type={type} step="any" defaultValue={value} required /></label>;
  return (
    <main className="stack">
      <h2>Studio admin</h2>
      {message && <p role="status" className="badge">{message}</p>}
      <p><a href="/admin-preview">Open the time simulator</a></p>
      <div className="split">
        <form action={save} className="stack" key={p?.sku ?? 'new'}>
          <h2>{p ? `Edit ${p.title}` : 'New listing'}</h2>
          <input type="hidden" name="sku" value={p?.sku ?? ''} />
          {field('title', 'Title', p?.title)}
          <label>Category<select name="category" defaultValue={p?.category} disabled={!!p}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></label>
          <label>Drop<select name="dropId" defaultValue={p?.dropId} disabled={!!p}>{drops.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
          {field('price', 'Price in USD', p && p.priceCents / 100, 'number')}
          {field('weight', 'Weight in grams, before packing', p?.weightG, 'number')}
          {field('height', 'Height in cm', p?.heightCm, 'number')}
          {field('width', 'Width in cm', p?.widthCm, 'number')}
          {field('clay', 'Clay body', p?.clay)}
          {field('glaze', 'Glaze', p?.glaze)}
          <label>Details (care, drainage hole, food safety)<textarea name="details" defaultValue={p?.details} /></label>
          <label>Add a photo (4:5, under 4 MB)<input type="file" name="photo" accept="image/jpeg,image/png,image/webp" /></label>
          {!!p?.images.length && <span><input type="checkbox" name="clearPhotos" /> Remove current photos ({p.images.length})</span>}
          <button className="solid">Save listing</button>
          {p && <a href="/admin">Cancel editing</a>}
        </form>
        <div className="stack">
          <h2>Listings ({pieces.length})</h2>
          {pieces.map(x => <form action={change} key={x.sku} className="row">
            <input type="hidden" name="sku" value={x.sku} />
            <span>{x.title}, {money(x.priceCents)}{x.stock ? '' : ', sold'}</span>
            <span className="row"><a href={`/admin?edit=${x.sku}`}>Edit</a>
              <button name="action" value={x.stock ? 'sold' : 'relist'}>{x.stock ? 'Mark sold' : 'Relist'}</button>
              <input type="checkbox" name="confirm" aria-label="Confirm delete" /><button name="action" value="delete">Delete</button></span>
          </form>)}
          <details><summary>Add or change a drop</summary>
            <form action={addDrop} className="stack">
              {field('id', 'Id (sp27, su27, au27, wi27)')}
              {field('name', 'Name')}
              {field('start', 'Opens (UTC)', undefined, 'datetime-local')}
              {field('end', 'Closes (UTC)', undefined, 'datetime-local')}
              <button>Save drop</button>
            </form>
          </details>
        </div>
      </div>
    </main>
  );
}
