import {useEffect,useRef,useState} from 'react';
import {ChevronLeft,ChevronRight,Pause,Play} from 'lucide-react';
import './Momentos.css';

const photos=[
  'Ivan e Shay se beijando no banco',
  'Ivan e Shay no jardim à noite',
  'Selfie do casal em um ambiente moderno',
  'Ivan e Shay no parque',
  'Ivan e Shay sorrindo juntos',
  'O casal junto à janela',
  'Retrato do casal no estúdio',
  'Selfie de Ivan e Shay na loja de roupas',
];
const count=photos.length;
const wrap=(index:number)=>(index+count)%count;

export default function Momentos(){
  const [active,setActive]=useState(0);
  const [visible,setVisible]=useState(false);
  const [paused,setPaused]=useState(false);
  const [hovered,setHovered]=useState(false);
  const [focused,setFocused]=useState(false);
  const [reduced,setReduced]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [loaded,setLoaded]=useState<number[]>([]);
  const section=useRef<HTMLElement>(null);
  const start=useRef<{x:number;y:number}|null>(null);
  useEffect(()=>{
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    const change=()=>setReduced(media.matches);
    media.addEventListener('change',change);
    return()=>media.removeEventListener('change',change);
  },[]);
  useEffect(()=>{
    const node=section.current;
    if(!node)return;
    if(!('IntersectionObserver' in window)){setVisible(true);return;}
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:0.2});
    observer.observe(node);
    return()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    if(!visible)return;
    setLoaded(previous=>Array.from(new Set([...previous,wrap(active-1),active,wrap(active+1)])));
  },[active,visible]);
  const playing=!paused&&!reduced;
  useEffect(()=>{
    if(!visible||!playing||hovered||focused)return;
    const timer=window.setTimeout(()=>setActive(index=>wrap(index+1)),5000);
    return()=>window.clearTimeout(timer);
  },[active,visible,playing,hovered,focused]);
  const move=(direction:number)=>setActive(index=>wrap(index+direction));
  return <section className="momentos" ref={section} aria-roledescription="carrossel" aria-labelledby="momentos-title"
    onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)}
    onFocusCapture={()=>setFocused(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))setFocused(false)}}
    onKeyDown={event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();move(event.key==='ArrowLeft'?-1:1);}}}>
    <p className="eyebrow">NOSSOS MOMENTOS</p>
    <h2 id="momentos-title">Cada lembrança, <em>um pedacinho da nossa história.</em></h2>
    <div className="momentos-stage">
      <div className="momentos-track"
        onTouchStart={event=>{const touch=event.touches[0];start.current={x:touch.clientX,y:touch.clientY};}}
        onTouchCancel={()=>{start.current=null;}}
        onTouchEnd={event=>{const origin=start.current;start.current=null;if(!origin)return;const touch=event.changedTouches[0];const dx=touch.clientX-origin.x;const dy=touch.clientY-origin.y;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)move(dx<0?1:-1);}}>
        {photos.map((alt,index)=>{
          const distance=wrap(index-active);
          const position=distance===0?'current':distance===1?'next':distance===count-1?'previous':distance<count/2?'far-next':'far-previous';
          const nearby=distance===0||distance===1||distance===count-1;
          const showImage=loaded.includes(index)||(visible&&nearby);
          return <div key={index} className={`momentos-slide ${position}`} aria-hidden={distance!==0}>
            {showImage&&<img src={`${import.meta.env.BASE_URL}momentos/foto-${index+1}.webp`} alt={alt} width="941" height={index===0?1671:1672} decoding="async" draggable={false}/>}
          </div>;
        })}
      </div>
      <button type="button" className="momentos-arrow momentos-prev" onClick={()=>move(-1)} aria-label="Foto anterior"><ChevronLeft size={23}/></button>
      <button type="button" className="momentos-arrow momentos-next" onClick={()=>move(1)} aria-label="Próxima foto"><ChevronRight size={23}/></button>
    </div>
    <div className="momentos-controls">
      <div className="momentos-dots" role="group" aria-label="Selecionar foto">
        {photos.map((_,index)=><button type="button" key={index} onClick={()=>setActive(index)} aria-label={`Foto ${index+1} de ${count}`} aria-current={index===active?'true':undefined} className={index===active?'selected':''}/>)}
      </div>
      <button type="button" className="momentos-pause" onClick={()=>{if(reduced){setReduced(false);setPaused(false);}else setPaused(value=>!value);}} aria-label={playing?'Pausar carrossel':'Reproduzir carrossel'}>{playing?<Pause size={15}/>:<Play size={15}/>}</button>
    </div>
    <span className="momentos-sr" aria-live={playing?'off':'polite'}>Foto {active+1} de {count}</span>
  </section>;
}
