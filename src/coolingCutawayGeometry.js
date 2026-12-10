// Original split-system teaching schematic, not a service layout.
// x separates inside/outside, y is height, z is physical depth.
export const TURN_LIMIT = 52;
export const CUTAWAY_FRAME = [360, 216];
export const clampTurn = angle => Math.max(-TURN_LIMIT, Math.min(TURN_LIMIT, angle));

export const CUTAWAY_STOPS = Object.freeze([
  { id:'evaporator', label:'Indoor coil', exam:'Evaporator', note:'The refrigerant picks up heat from the room.', tone:'cool' },
  { id:'compressor', label:'Compressor', exam:'Compressor', note:'It pushes the refrigerant around the loop and raises its pressure.', tone:'hot' },
  { id:'condenser', label:'Outdoor coil', exam:'Condenser', note:'The refrigerant gives that heat to the outdoor air.', tone:'hot' },
  { id:'meter', label:'Metering device', exam:'Metering device', note:'It drops the pressure before the refrigerant returns inside.', tone:'liquid' },
]);

function coil(x, z) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const y = 21 + i * 8;
    if (i > 0) {
      const last = pts[pts.length - 1][0];
      const side = i % 2 ? 1 : -1;
      pts.push([last + side * 4, y - 6, z], [last + side * 4, y - 2, z], [last, y, z]);
    } else pts.push([x-17,y,z]);
    pts.push([x + (i % 2 ? -17 : 17), y, z]);
  }
  return pts;
}
const indoor = coil(-89, 22);
const outdoor = coil(93, 23).reverse();
const low = [-40,15,51], pumpIn = [65,20,43], pumpOut = [65,48,43];
const valveIn = [-18,9,51], valveOut = [-30,9,51];

// Each segment ends exactly where the next begins. The four numbered
// stops trace one closed refrigerant loop, not an outdoor-air path.
const condenser = [pumpOut,[76,48,43],[76,61,43],...outdoor];
const liquidReturn = [condenser.at(-1),[76,21,51],[76,9,51],valveIn];
export const COOLING_ROUTES = [
  [valveOut,[-42,9,51],[-106,9,51],[-106,9,22],...indoor,[-106,61,49],[-106,15,49],low],
  [low,[39,15,51],[65,15,51],pumpIn,pumpOut],
  [...condenser,...liquidReturn.slice(1)],
  [valveIn,valveOut],
];

const faces = [];
const lines = [];
const corners = [[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]];
function box(x,y,z,w,h,d, kind, part) {
  const verts = corners.map(([u,v,k]) => [x+w*u,y+h*v,z+d*k]);
  for (const [side, ids] of [
    ['back',[1,0,3,2]], ['front',[4,5,6,7]], ['left',[0,4,7,3]],
    ['right',[5,1,2,6]], ['top',[3,7,6,2]], ['bottom',[0,1,5,4]],
  ]) faces.push({side, vertices:ids.map(i=>verts[i]),kind,part});
}
function line(vertices,kind,part) { lines.push({vertices,kind,part}); }
function housing(min,max,part) {
  // Open frame so the learner can see the parts and the pipe run.
  const y=67;
  for (const z of [-4,30]) for (const x of [min,max]) line([[x,12,z],[x,y,z]],'frame',part);
  line([[min,y,-4],[max,y,-4],[max,y,30],[min,y,30],[min,y,-4]],'frame',part);
}
function radiator(x,z,part) {
  box(x-21,17,z-7,42,48,6,'radiator',part);
  for (let i=0;i<10;i++) {
    const f=x-18+i*4;
    line([[f,18,z],[f,63,z]],'fin',part);
  }
}
function cylinder(cx,y,cz,r,h,kind,part) {
  const circle = (a, yy) => [cx+r*Math.cos(a), yy, cz+r*Math.sin(a)];
  const top = [];
  for (let i=0;i<12;i++) {
    const a=i*Math.PI/6, b=(i+1)*Math.PI/6;
    top.push(circle(a,y+h));
    faces.push({side:i%3===0?'right':'front',vertices:[circle(a,y),circle(b,y),circle(b,y+h),circle(a,y+h)],kind,part});
  }
  faces.push({side:'top',vertices:top,kind,part});
}
function fan(cx,cz,y,r,part) {
  cylinder(cx,y,cz,r+2,2,'fan',part);
  const spin = ([dx,dz],a) => [cx + dx*Math.cos(a) - dz*Math.sin(a), y+2.15, cz + dx*Math.sin(a) + dz*Math.cos(a)];
  for(let i=0;i<4;i++) {
    const a=i*Math.PI/2;
    faces.push({kind:'blade',side:'top',part,vertices:[[1,2],[r*.6,-4],[r*.88,-2],[r*.72,4],[3,5]].map(p=>spin(p,a))});
  }
  cylinder(cx,y+2.2,cz,3,2,'mount',part);
}

box(-137,-2,-33,274,5,95,'foundation');
box(-132,3,-28,129,3,77,'pad-cool');
box(3,3,-28,129,3,77,'pad-hot');
line([[0,6,-28],[0,6,47]],'division');
box(-121,6,-4,65,7,34,'mount','evaporator');
box(47,6,-4,76,7,34,'mount','condenser');
housing(-121,-56,'evaporator');
housing(47,123,'condenser');
radiator(-89,21,'evaporator');
radiator(93,22,'condenser');
fan(-88,12,68,14,'evaporator');
fan(92,12,68,16,'condenser');
cylinder(65,9,37,11,34,'pump','compressor');
box(-30,6,46,12,10,9,'valve','meter');
line([[-32,13,52],[-28,13,52],[-24,18,52],[-20,13,52],[-16,13,52]],'frame','meter');

const radians = n => n*Math.PI/180;
export function projectCutaway(point, angle) {
  const [x,y,z]=point;
  const yaw=radians(clampTurn(angle));
  const pitch=radians(26);
  const cross=x*Math.cos(yaw)+z*Math.sin(yaw);
  const depth=-x*Math.sin(yaw)+z*Math.cos(yaw);
  return {
    x:CUTAWAY_FRAME[0]/2+cross*1.08,
    y:135+(depth*Math.sin(pitch)-y*Math.cos(pitch))*1.08,
    depth:depth*Math.cos(pitch)+y*Math.sin(pitch),
  };
}
const heatPaths = {
  evaporator: [[-146,54,26],[-119,50,26]],
  condenser: [[115,50,27],[146,59,27]],
};
export function heatCueAt(stop, angle) {
  const route = heatPaths[stop];
  return route ? shapeAt({vertices:route},angle) : null;
}

function shapeAt(primitive, angle) {
  const vertices=primitive.vertices.map(p=>projectCutaway(p,angle));
  const points=vertices.map(({x,y})=>x.toFixed(1)+','+y.toFixed(1));
  return {...primitive, points:points.join(' '), vertices,
    depth:vertices.reduce((sum,p)=>sum+p.depth,0)/vertices.length};
}
export function renderCutaway(angle) {
  return {
    geometry:[...faces,...lines].map((s,key)=>({...shapeAt(s,angle), key})).sort((a,b)=>a.depth-b.depth),
    routes:COOLING_ROUTES.map(vertices=>shapeAt({vertices},angle)),
    pipes:[{vertices:COOLING_ROUTES[0],stop:0,tone:'cool'},
      {vertices:COOLING_ROUTES[1],stop:1,tone:'hot'},
      {vertices:condenser,stop:2,tone:'hot'},
      {vertices:liquidReturn,stop:2,tone:'liquid'},
      {vertices:COOLING_ROUTES[3],stop:3,tone:'liquid'}].map(s=>shapeAt(s,angle)),
  };
}

// Pick an arrow direction from a real projected segment, never a diagonal
// shortcut between pipe elbows.
export function flowArrow(vertices, fraction=.56) {
  const lengths=vertices.slice(1).map((p,i)=>Math.hypot(p.x-vertices[i].x,p.y-vertices[i].y));
  let distance=lengths.reduce((a,b)=>a+b,0)*fraction;
  for(let i=0;i<lengths.length;i++) {
    const n=lengths[i];
    if(n>0 && distance<=n) {
      const a=vertices[i], b=vertices[i+1], t=distance/n;
      return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,angle:Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI};
    }
    distance-=n;
  }
  return null;
}
