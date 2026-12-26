// Dependency-free interaction tests using a minimal DOM double.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('main.html','utf8');
const data = fs.readFileSync('store-data.js','utf8');
const app = fs.readFileSync('storefront.js','utf8');

function setup() {
  const nodes = new Map(), events = {}, windowEvents = {}, saved = new Map();
  function makeNode(id='') {
    const classes = new Set(), handlers = {};
    return {
      id, dataset:{}, style:{setProperty(){}}, innerHTML:'', textContent:'', value:'featured',
      hidden:false, open:false, tagName:'BUTTON',
      classList:{
        add:c=>classes.add(c), remove:c=>classes.delete(c), contains:c=>classes.has(c),
        toggle(c,force){const on=force ?? !classes.has(c); on?classes.add(c):classes.delete(c); return on;}
      },
      setAttribute(k,v){this[k]=v;}, addEventListener(k,f){(handlers[k]??=[]).push(f);},
      emit(k,e={}){for(const f of handlers[k]||[]) f({target:this,...e});},
      insertAdjacentHTML(){}, focus(){}, scrollIntoView(){},
      showModal(){this.open=true;}, close(){this.open=false;},
      querySelector(){return null;},
      closest(s){return s==='button,a'?this:null;}, matches(){return false;},
      hasAttribute(k){return Object.hasOwn(this.attrs||{},k);},
      getBoundingClientRect(){return {top:0,bottom:500,left:0,right:500};}
    };
  }
  for(const m of html.matchAll(/\bid="([^"]+)"/g)) nodes.set(m[1],makeNode(m[1]));
  const node = id => {if(!nodes.has(id)) nodes.set(id,makeNode(id)); return nodes.get(id);};
  const document = {
    title:'', body:{append(){}}, querySelector(s){return node(s.replace(/^#/,''));},
    querySelectorAll(s){return s==='dialog[open]'?[...nodes.values()].filter(n=>n.open):[];},
    getElementById:node, createElement(){return makeNode();},
    addEventListener(k,f){(events[k]??=[]).push(f);}
  };
  const location={hash:''};
  const context={
    document,location,console,encodeURIComponent,decodeURIComponent,
    localStorage:{getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)},
    matchMedia:()=>({matches:false}),setTimeout:()=>1,clearTimeout(){},
    requestAnimationFrame:f=>f(),innerHeight:800,
    addEventListener(){},window:{
      addEventListener(k,f){windowEvents[k]=f;},scrollTo(){},open(){}
    }
  };
  vm.createContext(context); vm.runInContext(data,context); vm.runInContext(app,context);
  function click(dataset={},props={}) {
    const target=Object.assign(makeNode(),{dataset,...props});
    for(const f of events.click||[]) f({target,preventDefault(){}});
  }
  return {node,click,location,windowEvents,saved,context};
}

test('catalogue loads with existing products and categories',()=>{
  const t=setup();
  assert.match(t.node('product-grid').innerHTML,/Maharani Royal Bridal Necklace/);
  assert.match(t.node('category-grid').innerHTML,/Solitaire Rings/);
});
test('category and price filters update catalogue',()=>{
  const t=setup();
  t.click({category:'Bridal Necklaces'});
  assert.match(t.node('product-grid').innerHTML,/Maharani/);
  assert.doesNotMatch(t.node('product-grid').innerHTML,/Solitaire Ring/);
  t.node('price-filter').emit('change',{target:{value:'low'}});
  assert.match(t.node('product-grid').innerHTML,/No pieces found/);
});
test('bag and wishlist persist locally and quantities update',()=>{
  const t=setup();
  t.click({wish:'1'}); assert.equal(JSON.parse(t.saved.get('faiz-wish'))[0],1);
  t.click({add:'1'}); assert.equal(t.node('bag-dialog').open,true);
  t.click({qty:'1',delta:'1'});
  assert.equal(JSON.parse(t.saved.get('faiz-bag'))[0].qty,2);
  assert.match(t.node('bag-total').innerHTML,/1,69,800/);
  t.click({remove:'1'}); assert.match(t.node('bag-list').innerHTML,/empty/);
});
test('product routes render detail and track recently viewed',()=>{
  const t=setup(); t.location.hash='#product/FJ-RG-101'; t.windowEvents.hashchange();
  assert.equal(t.node('detail-page').hidden,false);
  assert.match(t.node('detail-page').innerHTML,/Aurelia Crown Solitaire Ring/);
  assert.equal(JSON.parse(t.saved.get('faiz-recent'))[0],1);
});
test('search and selection controls respond',()=>{
  const t=setup();
  t.node('search-input').emit('input',{target:{value:'FJ-RG-101'}});
  assert.match(t.node('search-results').innerHTML,/Aurelia Crown/);
  assert.doesNotMatch(t.node('search-results').innerHTML,/Maharani/);
  t.node('hero-next').emit('click');
  assert.match(t.node('hero-title').innerHTML,/brilliance/);
});
