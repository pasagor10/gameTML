const frames = new Map();
const base = '/assets/sprites/heroes/ranger-preview/';
const files = {
  walkFront: 'chibi-bow-front-smooth-walk.webp',
  walkRear: 'chibi-bow-rear-smooth-walk.webp',
  attackFront: 'chibi-bow-combat-front-atlas.webp',
  attackRear: 'chibi-bow-combat-rear-atlas.webp',
};
let loading;

export function loadRangerPreview() {
  loading ??= Promise.allSettled(Object.entries(files).map(async ([key, file]) => {
    const image = new Image();
    image.src = base + file;
    await image.decode();
    frames.set(key, image);
  }));
  return loading;
}

export function drawRangerPreview(ctx, {pose, direction, time, height}) {
  const act = pose === 'attack' || pose === 'skill';
  const rear = direction === 'nw' || direction === 'ne';
  const left = direction === 'sw' || direction === 'nw';
  const shotTime = time % (pose === 'skill' ? 1.4 : 1);
  const active = act && shotTime < (pose === 'skill' ? .73 : .47);
  const atlas = frames.get((active ? 'attack' : 'walk') + (rear ? 'Rear' : 'Front'));
  if (!atlas) return false;

  const width = active ? 384 : 256;
  const sourceHeight = active ? 420 : 360;
  const columns = active ? 3 : 8;
  const charge = pose === 'skill' ? .2044 : .094;
  const release = pose === 'skill' ? .5037 : .2914;
  const frame = active ? (shotTime < charge ? 1 : shotTime < release ? 2 : 3)
    : pose === 'walk' ? 1 + Math.floor(time * 32 * 1.18) % 64 : 0;
  const x = frame % columns * width, y = Math.floor(frame / columns) * sourceHeight;
  const scale = height / 360;
  ctx.save();
  if (left) ctx.scale(-1, 1);
  ctx.drawImage(atlas, x, y, width, sourceHeight, -width * scale / 2, -sourceHeight * scale, width * scale, sourceHeight * scale);
  ctx.restore();
  return true;
}
