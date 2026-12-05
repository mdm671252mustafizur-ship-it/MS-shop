(function(){
  const root=document.documentElement;
  const read=()=>{try{return localStorage.getItem('theme')==='dark'?'dark':'light'}catch{return'light'}};
  function apply(theme){
    const value=theme==='dark'?'dark':'light';
    root.setAttribute('data-theme',value);
    const choice=document.getElementById('themeChoice');
    if(choice)choice.value=value;
  }
  apply(read());
  window.addEventListener('storage',event=>{if(event.key==='theme')apply(read())});
  function connect(){
    const choice=document.getElementById('themeChoice');
    if(!choice)return;
    choice.value=read();
    choice.addEventListener('change',()=>{
      const value=choice.value==='dark'?'dark':'light';
      try{localStorage.setItem('theme',value)}catch{}
      apply(value);
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',connect,{once:true});
  else connect();
})();
