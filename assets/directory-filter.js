(() => {
  const heading = document.getElementById('tools');
  if (!heading) return;
  const grid = Array.from(document.querySelectorAll('.grid')).find((el) => el.querySelector('.card a'));
  if (!grid) return;
  const cards = Array.from(grid.querySelectorAll('.card'));
  if (!cards.length) return;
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