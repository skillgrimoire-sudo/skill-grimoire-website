
(function(){
  const toggle = document.querySelector('[data-menu-toggle]');
  const nav = document.querySelector('[data-nav]');
  if(toggle && nav){
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  const revealEls = document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    const obs = new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{ if(entry.isIntersecting){ entry.target.classList.add('visible'); obs.unobserve(entry.target); } });
    },{threshold:.15});
    revealEls.forEach(el=>obs.observe(el));
  } else { revealEls.forEach(el=>el.classList.add('visible')); }

  document.querySelectorAll('[data-accordion] .accordion-trigger').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const item = btn.closest('.accordion-item');
      item.classList.toggle('open');
    });
  });

  const defaultNotices = [
    {title:'College-based registration', message:'Students will register through their college.', status:'Active', date:''},
    {title:'Offline exam mode', message:'The assessment will be conducted offline through partnered colleges.', status:'Active', date:''},
    {title:'Scholarship structure updated', message:'Degree top 4 per year and PU top 6 per year receive ₹50,000 each.', status:'Active', date:''}
  ];
  const getStore = (key, fallback=[]) => {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch(e){ return fallback; }
  };
  const setStore = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const noticeBoard = document.querySelector('[data-notice-board]');
  if(noticeBoard){
    const saved = getStore('sg_notices', []);
    if(saved.length){
      noticeBoard.innerHTML = saved.filter(n=>n.status === 'Active').slice(-6).reverse().map(n=>`<article class="notice-card"><strong>${escapeHtml(n.title)}</strong><span>${escapeHtml(n.message)}</span></article>`).join('');
    }
  }

  function escapeHtml(value){
    return String(value || '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
  }
  function downloadCSV(filename, rows){
    const csv = rows.map(row => row.map(v => '"' + String(v ?? '').replace(/"/g,'""') + '"').join(',')).join('\n');
    const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
  }
  function parseCSV(text){
    const rows = []; let row = [], cell = '', quoted = false;
    for(let i=0;i<text.length;i++){
      const ch = text[i], next = text[i+1];
      if(ch === '"' && quoted && next === '"'){ cell += '"'; i++; }
      else if(ch === '"'){ quoted = !quoted; }
      else if(ch === ',' && !quoted){ row.push(cell.trim()); cell=''; }
      else if((ch === '\n' || ch === '\r') && !quoted){ if(cell || row.length){ row.push(cell.trim()); rows.push(row); row=[]; cell=''; } if(ch === '\r' && next === '\n') i++; }
      else { cell += ch; }
    }
    if(cell || row.length){ row.push(cell.trim()); rows.push(row); }
    return rows;
  }

  // Admin dashboard
  const tabs = document.querySelectorAll('.admin-tab');
  if(tabs.length){
    tabs.forEach(tab=>tab.addEventListener('click',()=>{
      tabs.forEach(t=>t.classList.remove('active'));
      tab.classList.add('active');
      document.querySelectorAll('.admin-panel').forEach(panel=>panel.classList.remove('active'));
      document.getElementById(tab.dataset.tab + '-panel').classList.add('active');
    }));
  }

  const noticeForm = document.getElementById('notice-form');
  const noticeTable = document.querySelector('#notice-table tbody');
  function renderNotices(){
    if(!noticeTable) return;
    const notices = getStore('sg_notices', defaultNotices);
    noticeTable.innerHTML = notices.map(n=>`<tr><td>${escapeHtml(n.title)}</td><td>${escapeHtml(n.message)}</td><td>${escapeHtml(n.status)}</td><td>${escapeHtml(n.date)}</td></tr>`).join('');
  }
  if(noticeForm){
    renderNotices();
    noticeForm.addEventListener('submit', e=>{
      e.preventDefault();
      const fd = new FormData(noticeForm);
      const item = {title:fd.get('title'), message:fd.get('message'), status:fd.get('status'), date:new Date().toISOString().slice(0,10)};
      const notices = getStore('sg_notices', defaultNotices);
      notices.push(item); setStore('sg_notices', notices); noticeForm.reset(); renderNotices();
    });
  }

  const collegeForm = document.getElementById('college-form');
  const collegeTable = document.querySelector('#college-table tbody');
  function renderColleges(){
    if(!collegeTable) return;
    const colleges = getStore('sg_colleges', []);
    collegeTable.innerHTML = colleges.map(c=>`<tr><td>${escapeHtml(c.college)}</td><td>${escapeHtml(c.city)}</td><td>${escapeHtml(c.person)}</td><td>${escapeHtml(c.phone)}</td><td>${escapeHtml(c.email)}</td><td>${escapeHtml(c.status)}</td></tr>`).join('');
  }
  if(collegeForm){
    renderColleges();
    collegeForm.addEventListener('submit', e=>{
      e.preventDefault(); const fd = new FormData(collegeForm);
      const item = Object.fromEntries(fd.entries()); const colleges = getStore('sg_colleges', []);
      colleges.push(item); setStore('sg_colleges', colleges); collegeForm.reset(); renderColleges();
    });
  }

  document.querySelectorAll('[data-export]').forEach(btn=>btn.addEventListener('click',()=>{
    if(btn.dataset.export === 'notices'){
      const rows = [['Title','Message','Status','Date'], ...getStore('sg_notices', defaultNotices).map(n=>[n.title,n.message,n.status,n.date])];
      downloadCSV('skill-grimoire-notices.csv', rows);
    }
    if(btn.dataset.export === 'colleges'){
      const rows = [['College','City','Contact Person','Phone','Email','Status'], ...getStore('sg_colleges', []).map(c=>[c.college,c.city,c.person,c.phone,c.email,c.status])];
      downloadCSV('skill-grimoire-colleges.csv', rows);
    }
  }));

  const resultsFile = document.getElementById('results-file');
  const winnersBody = document.querySelector('#winners-table tbody');
  const rankingSummary = document.getElementById('ranking-summary');
  let latestWinners = [];
  if(resultsFile){
    resultsFile.addEventListener('change', async () => {
      const file = resultsFile.files[0]; if(!file) return;
      const rows = parseCSV(await file.text());
      const headers = rows.shift().map(h=>h.toLowerCase().trim());
      const idx = name => headers.findIndex(h => h === name.toLowerCase());
      const data = rows.filter(r=>r.length).map(r=>({
        student:r[idx('student name')] || r[idx('student')] || '',
        college:r[idx('college name')] || r[idx('college')] || '',
        category:r[idx('category')] || '',
        year:r[idx('year')] || '',
        exam:r[idx('exam category')] || r[idx('exam')] || '',
        marks:Number(r[idx('marks')] || 0)
      })).filter(r=>r.student && r.year && !Number.isNaN(r.marks));
      const groups = {};
      data.forEach(r=>{ const key = `${r.category}|${r.year}`; (groups[key] ||= []).push(r); });
      latestWinners = [];
      Object.values(groups).forEach(group=>{
        group.sort((a,b)=>b.marks-a.marks);
        const category = (group[0].category || '').toLowerCase();
        const limit = category.includes('pu') ? 6 : 4;
        group.slice(0,limit).forEach((r,i)=>latestWinners.push({...r, rank:i+1, scholarship:'₹50,000'}));
      });
      winnersBody.innerHTML = latestWinners.map(w=>`<tr><td>${escapeHtml(w.student)}</td><td>${escapeHtml(w.college)}</td><td>${escapeHtml(w.category)}</td><td>${escapeHtml(w.year)}</td><td>${escapeHtml(w.exam)}</td><td>${w.marks}</td><td>${w.rank}</td><td>${w.scholarship}</td></tr>`).join('');
      const degree = latestWinners.filter(w=>(w.category||'').toLowerCase().includes('degree')).length;
      const pu = latestWinners.filter(w=>(w.category||'').toLowerCase().includes('pu')).length;
      rankingSummary.innerHTML = `<div class="summary-pill"><strong>${latestWinners.length}</strong>Total selected</div><div class="summary-pill"><strong>${degree}</strong>Degree winners</div><div class="summary-pill"><strong>${pu}</strong>PU winners</div>`;
    });
  }
  const downloadWinners = document.getElementById('download-winners');
  if(downloadWinners){
    downloadWinners.addEventListener('click',()=>{
      const rows = [['Student Name','College Name','Category','Year','Exam Category','Marks','Rank','Scholarship Amount'], ...latestWinners.map(w=>[w.student,w.college,w.category,w.year,w.exam,w.marks,w.rank,w.scholarship])];
      downloadCSV('skill-grimoire-scholarship-winners.csv', rows);
    });
  }
})();
