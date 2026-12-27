(() => {
  const heading = document.getElementById('tools');
  if (!heading) return;
  const grid = Array.from(document.querySelectorAll('.grid')).find((el) => el.querySelector('.card a'));
  if (!grid) return;
  const cards = Array.from(grid.querySelectorAll('.card'));
  if (!cards.length) return;

  const ICONS={'Cake':'<circle cx="12" cy="15" r="6"/><path d="M12 9V5M9 5h6"/>','Salon':'<circle cx="7" cy="7" r="3"/><circle cx="7" cy="17" r="3"/><path d="M9.5 9.5 20 20M9.5 14.5 20 4"/>','Cleaning':'<path d="M5 21h14M7 21l2-9h6l2 9M12 12V4M9 4h6"/>','Plumber':'<path d="M14 4a5 5 0 0 0-6.6 6.6L3 15v6h6l4.4-4.4A5 5 0 0 0 20 10l-3.5 3.5-3-1-1-3z"/>','Bakery':'<path d="M4 10a8 6 0 0 1 16 0v8H4zM8 10l2 3M13 9l2 3"/>','Restaurant':'<path d="M6 3v8M3 3v5a3 3 0 0 0 6 0V3M6 11v10M18 3c-2 3-2 7 0 9v9"/>','Dental':'<path d="M7 4h10c3 0 4 4 3 7l-2 8c-.4 2-3 2-3.5 0L13 13h-2l-1.5 6c-.5 2-3.1 2-3.5 0L4 11c-1-3 0-7 3-7z"/>','Toy':'<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M12 9V4M8 4h8"/>','Commercial':'<path d="M4 21V6l8-3v18M12 21h8V10h-8M7 9h2M7 13h2M7 17h2"/>','Freelancer':'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/>','Pressure':'<path d="M4 20 14 10M14 6l4 4M16 4l4 4M7 21h10M18 14l2 2"/>','House':'<path d="M4 11 12 4l8 7M6 10v10h12V10M10 20v-6h4v6"/>'};
  cards.forEach(card=>{const title=card.querySelector('h3')?.textContent||'';const key=Object.keys(ICONS).find(k=>title.includes(k))||'Freelancer';const s=document.createElement('span');s.className='tool-icon';s.setAttribute('aria-hidden','true');s.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+ICONS[key]+'</svg>';card.prepend(s);});
  const categories = [...new Set(cards.map((card) => card.querySelector('.tag')?.textContent.trim()).filter(Boolean))];
  const controls = document.createElement('section');
  controls.className = 'directory-controls';
  controls.setAttribute('aria-label','Calculator search and category filters');
  const searchWrap=document.createElement('div');searchWrap.className='directory-search-wrap';
  const label=document.createElement('label');label.htmlFor='tool-directory-search';label.textContent='Find a pricing calculator';
  const input=document.createElement('input');input.id='tool-directory-search';input.className='directory-search';input.type='search';input.placeholder='Search by tool, service or category…';input.autocomplete='off';
  searchWrap.append(label,input);
  const filters=document.createElement('div');filters.className='directory-filters';filters.setAttribute('role','group');filters.setAttribute('aria-label','Filter calculators by category');
  const makeButton=(name,value,active)=>{const b=document.createElement('button');b.type='button';b.className='directory-filter';b.dataset.category=value;b.textContent=name;b.setAttribute('aria-pressed',String(active));return b;};
  filters.append(makeButton('All tools','all',true));categories.forEach((c)=>filters.append(makeButton(c,c,false)));
  const status=document.createElement('p');status.className='directory-status';status.setAttribute('aria-live','polite');
  controls.append(searchWrap,filters,status);heading.insertAdjacentElement('afterend',controls);
  let active='all';
  const apply=()=>{const q=input.value.trim().toLowerCase();let n=0;cards.forEach(card=>{const c=card.querySelector('.tag')?.textContent.trim()||'';const show=(active==='all'||active===c)&&(!q||card.textContent.toLowerCase().includes(q));card.hidden=!show;if(show)n++;});
    status.textContent=n+' of '+cards.length+' calculators shown';
    let empty=grid.querySelector('.directory-empty');if(!n&&!empty){empty=document.createElement('p');empty.className='directory-empty';empty.textContent='No matching calculators. Try a different search or category.';empty.setAttribute('role','status');grid.append(empty);}else if(empty){empty.hidden=n>0;}
  };
  filters.addEventListener('click',(e)=>{const b=e.target.closest('button[data-category]');if(!b)return;active=b.dataset.category;filters.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));apply();});
  input.addEventListener('input',apply);apply();
})();