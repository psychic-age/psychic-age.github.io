(()=>{
  const gate=document.getElementById('hiss-gate');
  const button=document.getElementById('hiss-open');
  button.addEventListener('click',()=>{
    if(!gate.open) gate.showModal();
    gate.scrollTop=0;
  });
  gate.querySelector('button').addEventListener('click',()=>gate.close());
  gate.addEventListener('click',event=>{
    if(event.target!==gate) return;
    const r=gate.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom) gate.close();
  });
  gate.addEventListener('close',()=>button.focus({preventScroll:true}));
})();
