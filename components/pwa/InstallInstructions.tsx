"use client";
import {usePwa} from "./PwaProvider";
export default function InstallInstructions(){
 const {enabled,prompt,installed,install}=usePwa();
 return <div className="mt-8 space-y-5">
 {installed?<p role="status" className="trm-surface p-5 text-green-300">Instalación aceptada. Busca Tramassso en tu pantalla de inicio.</p>:null}
 {!enabled?<p className="trm-surface p-5 text-orange-300">Vista previa: la instalación automática se activa solo en producción.</p>:null}
 {enabled&&prompt&&!installed?<button type="button" className="trm-action w-full sm:w-auto" onClick={()=>void install()}>Instalar Tramassso</button>:null}
 <div className="grid gap-4 md:grid-cols-2"><section className="trm-surface p-6"><h2 className="trm-display text-xl uppercase">iPhone / iPad</h2><ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6 text-zinc-300"><li>Abre tramassso.com en Safari.</li><li>Toca Compartir y elige Añadir a pantalla de inicio.</li><li>Confirma Añadir. Si aparece Abrir como app web, actívalo.</li></ol></section><section className="trm-surface p-6"><h2 className="trm-display text-xl uppercase">Android / ordenador</h2><ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6 text-zinc-300"><li>Abre Tramassso en Chrome o un navegador compatible.</li><li>Usa el botón de instalación si aparece, o abre el menú del navegador.</li><li>Selecciona Instalar aplicación o Añadir a pantalla de inicio, si está disponible.</li></ol></section></div>
 <p className="text-sm leading-6 text-zinc-400">No necesitas descargar nada de una tienda. La disponibilidad depende del navegador y del dispositivo. Los datos se consultan en línea; sin conexión verás un aviso, no una copia de tu cuenta.</p>
 </div>;
}
