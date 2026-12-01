import {FRONTIER_BACK,FRONTIER_FORWARD} from './frontier.js';

// The road and the landmark footprints are drawn into the ground layer.
// Gates and combat bounds use world coordinates independent of the scenery.
const layouts={
 'camp-fern': {road:[[-375,655],[22,115],[345,-50]], motif:'clearing', site:[-160,90]},
 fern: {road:[[-740,465],[-260,320],[-280,-50],[415,-275]], motif:'roots', site:[-490,75]},
 amber: {road:[[-460,800],[-285,420],[335,480],[615,-120]], motif:'quarry', site:[-320,-250]},
 mist: {road:[[-690,620],[-130,505],[230,220],[375,-490]], motif:'pools', site:[-340,-120]},
 'camp-snow': {road:[[-490,490],[22,115],[520,-355]], motif:'clearing', site:[150,130]},
 snow: {road:[[-790,575],[-410,475],[-395,-75],[330,-410]], motif:'drifts', site:[170,355]},
 glacier: {road:[[-330,730],[-90,540],[-200,110],[290,-160],[645,-440]], motif:'fissure', site:[-510,-170]},
 thunder: {road:[[-510,590],[55,515],[540,130],[420,-320]], motif:'sigil', site:[-460,-170]},
 'camp-cinder': {road:[[-400,580],[22,115],[570,-230]], motif:'clearing', site:[130,85]},
 cinder: {road:[[-875,480],[-630,235],[-55,-80],[-30,-530]], motif:'embers', site:[410,300]},
 magma: {road:[[-390,740],[-90,320],[440,268],[655,18]], motif:'lava', site:[-420,-208]},
 ruins: {road:[[-550,610],[-550,170],[40,170],[40,-330],[525,-330]], motif:'blocks', site:[320,110]},
 'camp-lotus': {road:[[-460,765],[22,115],[380,60],[620,-415]], motif:'clearing', site:[-35,-40]},
 lotus: {road:[[-710,490],[-435,275],[100,265],[470,-290]], motif:'lotuses', site:[-215,-260]},
 prism: {road:[[-490,750],[-160,200],[20,-35],[-155,-460],[380,-575]], motif:'prisms', site:[385,245]},
 crown: {road:[[-530,780],[-580,260],[-58,-50],[195,-410]], motif:'terraces', site:[175,-405]},
};

export function frontierLayout(region){
 const {road,motif,site}=layouts[region.id];
 const route=[FRONTIER_BACK,...road.map(([x,y])=>({x,y}))];
 if(region.id!=='crown')route.push(FRONTIER_FORWARD);
 return {route,motif,site};
}
