// script.js
const postsGrid = document.getElementById('posts-grid');
const featuredCard = document.getElementById('featured-card');
const resultCount = document.getElementById('result-count');
const tagsWrap = document.getElementById('tags');
const recentList = document.getElementById('recent');
const searchInput = document.getElementById('search');
const sortSelect = document.getElementById('sort');
const articleView = document.getElementById('article-view');
const articleContent = document.getElementById('article-content');

document.getElementById('year').textContent = new Date().getFullYear();

// simple utility
function formatDate(dStr){
  const d = new Date(dStr);
  return d.toLocaleDateString('vi-VN',{year:'numeric',month:'short',day:'numeric'});
}

// render featured (first newest)
function renderFeatured(list){
  if(!list.length) { featuredCard.innerHTML = ''; return; }
  const first = list.slice().sort((a,b)=> new Date(b.date)-new Date(a.date))[0];
  featuredCard.innerHTML = `
    <div class="card post-card">
      <img src="${first.image}" alt="">
      <div style="padding:10px">
        <div class="post-meta">${formatDate(first.date)} • ${first.author}</div>
        <h3 class="post-title">${first.title}</h3>
        <p class="post-excerpt">${first.excerpt}</p>
        <a class="btn" href="?article=${first.id}">Đọc tiếp</a>
      </div>
    </div>
  `;
}

// render posts list
function renderPosts(list){
  postsGrid.innerHTML = '';
  if(!list.length){
    postsGrid.innerHTML = '<div class="card">Không tìm thấy bài viết nào.</div>';
    resultCount.textContent = '0 bài';
    return;
  }
  resultCount.textContent = ${list.length} bài;
  list.forEach(p=>{
    const el = document.createElement('div');
    el.className = 'card post-card';
    el.innerHTML = `
      <img src="${p.image}" alt="${p.title}">
      <div style="padding:10px">
        <div class="post-meta">${p.category} • ${formatDate(p.date)}</div>
        <h4 class="post-title">${p.title}</h4>
        <p class="post-excerpt">${p.excerpt}</p>
        <div style="display:flex;gap:8px;align-items:center;margin-top:8px">
          <a href="?article=${p.id}" class="btn" style="padding:8px 12px;font-size:14px">Đọc</a>
          <div style="margin-left:auto;color:var(--muted);font-size:13px">${p.tags.join(', ')}</div>
        </div>
      </div>
    `;
    postsGrid.appendChild(el);
  });
}

// tags
function renderTags(list){
  const tagSet = new Set();
  list.forEach(p=> p.tags.forEach(t=>tagSet.add(t)));
  tagsWrap.innerHTML = '';
  Array.from(tagSet).slice(0,20).forEach(t=>{
    const b = document.createElement('button');
    b.className = 'tag';
    b.textContent = t;
    b.onclick = ()=> applyFilter({tag: t});
    tagsWrap.appendChild(b);
  });
}

// recent list
function renderRecent(list){
  const sorted = list.slice().sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,5);
  recentList.innerHTML = '';
  sorted.forEach(s=>{
    const li = document.createElement('li');
    li.innerHTML = <a href="?article=${s.id}">${s.title}</a><div style="color:var(--muted);font-size:12px">${formatDate(s.date)}</div>;
    recentList.appendChild(li);
  });
}

// filtering / searching
let CURRENT = ARTICLES.slice();

function applyFilter({category=null, tag=null, q=null, sort=null} = {}){
  let out = ARTICLES.slice();

  if(category) out = out.filter(p=> p.category.toLowerCase() === category.toLowerCase());
  if(tag) out = out.filter(p=> p.tags.map(x=>x.toLowerCase()).includes(tag.toLowerCase()));
  if(q){
    const qq = q.toLowerCase();
    out = out.filter(p=>
      p.title.toLowerCase().includes(qq) ||
      p.excerpt.toLowerCase().includes(qq) ||
      (p.tags.join(' ').toLowerCase().includes(qq))
    );
  }
  if(sort === 'newest') out.sort((a,b)=> new Date(b.date)-new Date(a.date));
  if(sort === 'oldest') out.sort((a,b)=> new Date(a.date)-new Date(b.date));
  if(sort === 'popular') out.sort((a,b)=> 0); // placeholder

  CURRENT = out;
  renderFeatured(out);
  renderPosts(out);
  renderRecent(out);
}

// quick category buttons
document.querySelectorAll('.nav-btn').forEach(btn=>{
  btn.addEventListener('click', (e)=>{
    document.querySelectorAll('.nav-btn').forEach(b=>b.classList.remove('active'));
    e.currentTarget.classList.add('active');
    const txt = e.currentTarget.textContent.trim();
    if(txt === 'Tất cả') applyFilter({}); 
    else applyFilter({category: mapCategory(txt)});
  });
});
function mapCategory(txt){
  // map label to category string used in data
  const map = {
    'Học tập': 'Học tập',
    'Đời sống': 'Đời sống',
    'Công nghệ': 'Công nghệ'
  };
  return map[txt] || txt;
}

// search
searchInput.addEventListener('input', (e)=>{
  applyFilter({q: e.target.value, sort: sortSelect.value});
});

// sort
sortSelect.addEventListener('change', (e)=>{
  applyFilter({q: searchInput.value, sort: e.target.value});
});

// handle query string for article detail view
function getQueryParam(name){
  const params = new URLSearchParams(location.search);
  return params.get(name);
}

function showArticleById(id){
  const post = ARTICLES.find(p=>p.id === id);
  if(!post) return showNotFound();
  articleView.classList.remove('hidden');
  articleContent.innerHTML = `
    <h2>${post.title}</h2>
    <div class="post-meta">${post.category} • ${formatDate(post.date)} • ${post.author}</div>
    <img src="${post.image}" alt="">
    <div class="content">${post.content}</div>
  `;
  // hide other main sections visually
  document.querySelector('.grid').style.display = 'none';
  document.querySelector('.sidebar').style.display = 'none';
  document.querySelector('.hero').style.display = 'none';
  document.querySelector('.controls').style.display = 'none';
  window.scrollTo(0,0);
}

// back link
document.querySelector('.back').addEventListener('click',(e)=>{
  e.preventDefault();
  history.pushState({},'', './');
  hideArticle();
  applyFilter({});
});

function hideArticle(){
  articleView.classList.add('hidden');
  document.querySelector('.grid').style.display = '';
  document.querySelector('.sidebar').style.display = '';
  document.querySelector('.hero').style.display = '';
  document.querySelector('.controls').style.display = '';
}

// not found
function showNotFound(){
  articleContent.innerHTML = <h2>Không tìm thấy bài viết</h2><p>Xin kiểm tra lại.</p>;
  articleView.classList.remove('hidden');
}

// initial render
function init(){
  renderTags(ARTICLES);
  applyFilter({}); // default
  // article detail if ?article=id
  const aid = getQueryParam('article');
  if(aid) showArticleById(aid);
}

// support back/forward
window.addEventListener('popstate', ()=> {
  const aid = getQueryParam('article');
  if(aid) showArticleById(aid);
  else hideArticle();
});

init();