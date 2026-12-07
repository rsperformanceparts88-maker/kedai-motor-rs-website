(() => {
  const $ = (s) => document.querySelector(s);
  const cart = new Map();
  let activeCategory = "All";
  const categories = ["All", ...new Set(PRODUCTS.map(p => p.category))];
  const money = n => `RM ${Number(n).toFixed(2)}`;
  const safe = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const priceLabel = p => p.price == null ? "Contact for price" : money(p.price);

  function renderFilters(){
    $("#categoryFilters").innerHTML = categories.map(c => `<button class="filter-btn ${c===activeCategory?"active":""}" data-category="${safe(c)}">${safe(c.toUpperCase())}</button>`).join("");
  }
  function renderProducts(){
    const term = $("#searchInput").value.toLowerCase().trim();
    const list = PRODUCTS.filter(p => (activeCategory==="All" || p.category===activeCategory) &&
      [p.name,p.brand,p.category,p.description].join(" ").toLowerCase().includes(term));
    $("#productGrid").innerHTML = list.map(p => `<article class="product-card">
      <div class="product-image">${p.image ? `<img src="${safe(p.image)}" alt="${safe(p.name)}" loading="lazy">` : `<span class="product-placeholder">RS</span>`}<span class="product-tag">${safe(p.tag||p.category)}</span></div>
      <div class="product-info"><span class="product-brand">${safe(p.brand)}</span><h3>${safe(p.name)}</h3><p>${safe(p.description)}</p>
      <div class="product-bottom"><span class="price">${priceLabel(p)}</span><button class="add-btn" data-add="${safe(p.id)}">ADD TO CART +</button></div></div>
    </article>`).join("");
    $("#emptyState").hidden = list.length > 0;
  }
  function renderCart(){
    const entries = [...cart.entries()].map(([id,qty]) => ({p:PRODUCTS.find(x=>x.id===id),qty})).filter(x=>x.p);
    $("#cartCount").textContent = entries.reduce((n,x)=>n+x.qty,0);
    $("#cartItems").innerHTML = entries.length ? entries.map(({p,qty}) => `<div class="cart-row"><div><h4>${safe(p.name)}</h4><small>${safe(p.brand)} · ${priceLabel(p)}</small><div class="qty-controls"><button data-qty="${safe(p.id)}" data-delta="-1">−</button><span>${qty}</span><button data-qty="${safe(p.id)}" data-delta="1">+</button><button class="remove-btn" data-remove="${safe(p.id)}">REMOVE</button></div></div><strong>${p.price==null?"—":money(p.price*qty)}</strong></div>`).join("") : `<p class="fine-print">Your cart is empty. Browse the catalogue and add products to get started.</p>`;
    const total = entries.reduce((n,x)=>n+(x.p.price==null?0:x.p.price*x.qty),0);
    const hasUnknown = entries.some(x=>x.p.price==null);
    $("#cartTotal").textContent = entries.length ? (hasUnknown ? `${money(total)} + items to confirm` : money(total)) : money(0);
    $("#checkoutOpen").disabled = !entries.length;
    $("#checkoutOpen").style.opacity = entries.length ? "1" : ".45";
  }
  function openCart(){ $("#overlay").classList.add("open"); $("#cartDrawer").classList.add("open"); $("#cartDrawer").setAttribute("aria-hidden","false"); }
  function closeCart(){ $("#overlay").classList.remove("open"); $("#cartDrawer").classList.remove("open"); $("#cartDrawer").setAttribute("aria-hidden","true"); }
  function openCheckout(){ closeCart(); $("#checkoutModal").classList.add("open"); }
  function closeCheckout(){ $("#checkoutModal").classList.remove("open"); }
  function orderMessage(data){
    const items = [...cart.entries()].map(([id,qty])=>{const p=PRODUCTS.find(x=>x.id===id);return p?`• ${p.name} (${p.brand}) x ${qty} — ${priceLabel(p)}`:"";}).filter(Boolean).join("\n");
    const total = [...cart.entries()].reduce((n,[id,qty])=>{const p=PRODUCTS.find(x=>x.id===id);return n+(p?.price==null?0:p.price*qty);},0);
    return `Hello ${window.SHOP_CONFIG.shopName}, I would like to enquire about this order:\n\n${items}\n\nEstimated priced items subtotal: ${money(total)}\n\nName: ${data.name}\nPhone: ${data.phone}\nDelivery address: ${data.address}\nNotes: ${data.notes||"-"}\n\nPlease confirm stock, final price, shipping and payment instructions.`;
  }

  $("#categoryFilters").addEventListener("click", e=>{const b=e.target.closest("[data-category]");if(!b)return;activeCategory=b.dataset.category;renderFilters();renderProducts();});
  $("#searchInput").addEventListener("input",renderProducts);
  $("#productGrid").addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(!b)return;cart.set(b.dataset.add,(cart.get(b.dataset.add)||0)+1);renderCart();b.textContent="ADDED ✓";setTimeout(()=>b.textContent="ADD TO CART +",900);});
  $("#cartItems").addEventListener("click",e=>{
    const q=e.target.closest("[data-qty]"),r=e.target.closest("[data-remove]");
    if(q){const id=q.dataset.qty,next=(cart.get(id)||0)+Number(q.dataset.delta);if(next<=0)cart.delete(id);else cart.set(id,next);}
    if(r)cart.delete(r.dataset.remove);renderCart();
  });
  $("#cartOpen").addEventListener("click",openCart);$("#cartClose").addEventListener("click",closeCart);$("#continueShopping").addEventListener("click",closeCart);$("#overlay").addEventListener("click",closeCart);
  $("#checkoutOpen").addEventListener("click",openCheckout);$("#checkoutClose").addEventListener("click",closeCheckout);
  $("#checkoutModal").addEventListener("click",e=>{if(e.target===$("#checkoutModal"))closeCheckout();});
  $("#checkoutForm").addEventListener("submit",e=>{
    e.preventDefault();
    const number=window.SHOP_CONFIG.whatsappNumber||"";
    if(!/^60\d{8,11}$/.test(number)){alert("WhatsApp number is not configured yet. Please add your shop number in config.js first.");return;}
    const data=Object.fromEntries(new FormData(e.currentTarget).entries());
    const url=`https://wa.me/${number}?text=${encodeURIComponent(orderMessage(data))}`;
    window.open(url,"_blank","noopener");
  });
  $("#footerWhatsApp").addEventListener("click",e=>{const n=window.SHOP_CONFIG.whatsappNumber||"";if(!/^60\d{8,11}$/.test(n)){e.preventDefault();alert("Please add your shop WhatsApp number in config.js first.");}else e.currentTarget.href=`https://wa.me/${n}?text=${encodeURIComponent("Hello Kedai Motor RS, I would like to make an enquiry.")}`;});
  $("#menuToggle").addEventListener("click",()=>{const nav=document.querySelector(".desktop-nav");const shown=nav.style.display==="flex";nav.style.display=shown?"none":"flex";if(!shown){nav.style.position="absolute";nav.style.top="70px";nav.style.left="0";nav.style.right="0";nav.style.padding="20px";nav.style.background="#111214";nav.style.flexDirection="column";nav.style.borderBottom="1px solid #333";}});
  $("#year").textContent=new Date().getFullYear();
  renderFilters();renderProducts();renderCart();
})();