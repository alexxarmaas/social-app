export const islands = [
  {slug:"gran-canaria",name:"Gran Canaria",aliases:["gran canaria","las palmas de gran canaria","vecindario","maspalomas","sonnenland","castillo del romeral","santa lucia de tirajana","san bartolome de tirajana","telde","arinaga","aguimes","ingenio","arucas","galdar","agaete","mogan","teror","valsequillo"],guide:"Desde encuentros en el sureste hasta concentraciones en el área metropolitana, consulta el municipio exacto y los requisitos de participación antes de desplazarte."},
  {slug:"tenerife",name:"Tenerife",aliases:["tenerife","la laguna","las chumberas","santa cruz de tenerife","arona","adeje","granadilla de abona","la orotava","puerto de la cruz","los realejos"],guide:"Comprueba si la cita se celebra en el área metropolitana, el norte o el sur de Tenerife. La ubicación exacta y el organizador figuran en cada evento."},
  {slug:"lanzarote",name:"Lanzarote",aliases:["lanzarote","arrecife","tias","tinajo","teguise","yaiza","haria","san bartolome de lanzarote"],guide:"Consulta el punto de encuentro y las condiciones del recinto antes de acudir a una concentración en Lanzarote."},
  {slug:"fuerteventura",name:"Fuerteventura",aliases:["fuerteventura","puerto del rosario","corralejo","tuineje","pajara","betancuria","morro jable"],guide:"Planifica el desplazamiento y confirma los horarios de acceso a los encuentros de Fuerteventura."},
  {slug:"la-palma",name:"La Palma",aliases:["isla de la palma","santa cruz de la palma","los llanos de aridane","tazacorte","el paso de la palma","fuencaliente de la palma"],guide:"Consulta las comunicaciones de cada organizador y comprueba el estado de las carreteras para llegar al encuentro."},
  {slug:"la-gomera",name:"La Gomera",aliases:["la gomera","san sebastian de la gomera","valle gran rey","hermigua","agulo","vallehermoso"],guide:"Verifica el municipio, la hora y las condiciones de participación antes de planificar un encuentro en La Gomera."},
  {slug:"el-hierro",name:"El Hierro",aliases:["el hierro","valverde del hierro","la frontera del hierro","el pinar del hierro"],guide:"Comprueba los accesos y la ubicación exacta en la ficha del organizador antes de acudir a una cita del motor."},
  {slug:"la-graciosa",name:"La Graciosa",aliases:["la graciosa","caleta de sebo","pedro barba"],guide:"Verifica las restricciones locales de circulación y acceso antes de planificar cualquier actividad relacionada con vehículos en La Graciosa."},
] as const;
export type IslandSlug=typeof islands[number]["slug"];
export function normalizeLocation(text:string){return text.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();}
export function identifyEventIsland(location:string):IslandSlug|null {
  const value=" "+normalizeLocation(location)+" ";
  // Explicit island name takes precedence over municipality hints, except where conflicting names appear.
  const explicit=islands.filter(island=>value.includes(" "+normalizeLocation(island.name)+" "));
  // "Las Palmas" is a province; never infer an island from it alone.
  if(explicit.length===1)return explicit[0].slug;
  if(explicit.length>1)return null;
  const matches=islands.filter(island=>island.aliases.some(alias=>value.includes(" "+normalizeLocation(alias)+" ")));
  return matches.length===1?matches[0].slug:null;
}
export function eventIslandCounts(events:{location:string}[]){const result:Partial<Record<IslandSlug,number>>={};for(const event of events){const island=identifyEventIsland(event.location);if(island)result[island]=(result[island]??0)+1;}return result;}
