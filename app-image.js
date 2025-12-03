(function(){
  const searchInput = document.getElementById('search-input');
  const typeFilters = document.querySelectorAll('.type-btn');
  const areaFilter = document.getElementById('area-filter');
  const crowdFilter = document.getElementById('crowd-filter');
  const sortSelect = document.getElementById('sort-select');
  const placesGrid = document.getElementById('places-grid');
  const resultsCount = document.getElementById('results-count');
  const emptyState = document.getElementById('empty-state');
  const heroPreview = document.getElementById('hero-preview');

  let currentType = 'all', currentSearch='', currentArea='all', currentCrowd='any', currentSort='featured';

  const crowdOrder = { Low:1, Medium:2, Busy:3, Full:4 };

  function init(){
    populateAreas();
    attachEvents();
    renderAll();
    renderHeroFeatured();
  }

  function populateAreas(){
    const areas = Array.from(new Set(places.map(p=>p.area))).sort();
    areaFilter.innerHTML = '<option value="all">All areas</option>';
    areas.forEach(a=>{
      const o = document.createElement('option'); o.value=a; o.textContent=a; areaFilter.appendChild(o);
    });
  }

  function attachEvents(){
    searchInput.addEventListener('input', e=>{ currentSearch = e.target.value.trim().toLowerCase(); renderAll(); });
    typeFilters.forEach(btn=>{
      btn.addEventListener('click', ()=>{
        typeFilters.forEach(b=>b.classList.remove('active'));
        btn.classList.add('active');
        currentType = btn.dataset.type;
        renderAll();
      });
    });
    areaFilter.addEventListener('change', e=>{ currentArea = e.target.value; renderAll(); });
    crowdFilter.addEventListener('change', e=>{ currentCrowd = e.target.value; renderAll(); });
    sortSelect.addEventListener('change', e=>{ currentSort = e.target.value; renderAll(); });
  }

  function filterPlaces(){
    return places.filter(p=>{
      if(currentType !== 'all' && p.type.toLowerCase() !== currentType) return false;
      if(currentArea !== 'all' && p.area !== currentArea) return false;
      if(currentCrowd !== 'any' && p.crowdLevel !== currentCrowd) return false;
      if(currentSearch){
        const text = (p.name + ' ' + p.area + ' ' + p.type).toLowerCase();
        if(!text.includes(currentSearch)) return false;
      }
      return true;
    });
  }

  function sortPlaces(list){
    const copy = [...list];
    if(currentSort === 'crowd'){
      copy.sort((a,b)=> (crowdOrder[a.crowdLevel]||99) - (crowdOrder[b.crowdLevel]||99));
    } else if(currentSort === 'rating-desc'){
      copy.sort((a,b)=> (b.rating||0) - (a.rating||0));
    }
    return copy;
  }

  function renderAll(){
    const filtered = filterPlaces();
    const sorted = sortPlaces(filtered);
    renderGrid(sorted);
    resultsCount.textContent = `${sorted.length} spot${sorted.length !== 1 ? 's' : ''}`;
    emptyState.classList.toggle('hidden', sorted.length>0);
    renderHeroStats(filtered);
  }

  function renderGrid(list){
    if(!list.length){ placesGrid.innerHTML=''; return; }
    placesGrid.innerHTML = list.map(p=>cardHtml(p)).join('');
    // attach click to cards to show quick modal / bigger hero image (simple)
    document.querySelectorAll('.card').forEach(card=>{
      card.addEventListener('click', ()=>{
        const idx = card.dataset.idx;
        const place = list[idx];
        showLargePreview(place);
      });
    });
    // after injecting, assign dataset idx according to current order
    // (we used list map but indexes may not match global array)
    const cards = placesGrid.querySelectorAll('.card');
    cards.forEach((c,i)=> c.dataset.idx = i);
  }

  function cardHtml(p){
    return `
      <article class="card">
        <img loading="lazy" src="${p.image}" alt="${escapeHtml(p.name)}">
        <div class="dark-overlay">
          <div class="tag-row">
            <div class="type-pill">${escapeHtml(p.type)}</div>
            <div class="crowd-pill crowd-${p.crowdLevel}">${escapeHtml(p.crowdLevel)}</div>
          </div>
          <div>
            <div class="title">${escapeHtml(p.name)}</div>
            <div class="meta">${escapeHtml(p.area)} • ${p.waitTime} • ★ ${p.rating.toFixed(1)}</div>
          </div>
        </div>
      </article>
    `;
  }

  function renderHeroFeatured(){
    // pick first place as featured
    const featured = places[0];
    if(!featured) return;
    heroPreview.innerHTML = `
      <img src="${featured.image}" alt="">
      <div class="overlay">
        <div class="meta">${escapeHtml(featured.name)} • ${escapeHtml(featured.area)}</div>
        <div style="font-weight:700">${escapeHtml(featured.crowdLevel)} crowd • ${escapeHtml(featured.waitTime)}</div>
      </div>
    `;
  }

  function showLargePreview(place){
    // simple behavior: replace hero preview with clicked place briefly
    heroPreview.innerHTML = `
      <img src="${place.image}" alt="">
      <div class="overlay">
        <div class="meta">${escapeHtml(place.name)} • ${escapeHtml(place.area)}</div>
        <div style="font-weight:700">${escapeHtml(place.crowdLevel)} crowd • ${escapeHtml(place.waitTime)}</div>
      </div>
    `;
    // scroll to top of hero so user sees it
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderHeroStats(filtered){
    // could show small stats below hero — keep simple for now
    // (no DOM element required here).
  }

  function escapeHtml(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  document.addEventListener('DOMContentLoaded', init);
})();
