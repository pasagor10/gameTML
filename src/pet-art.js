// Companion artwork uses ground-relative coordinates and faces right.
const ink = '#211c32';
const paths = new Map();

function shape(c, data, fill, stroke = ink, width = 1.35) {
  if (!paths.has(data)) paths.set(data, new Path2D(data));
  const path = paths.get(data);
  if (fill) {
    c.fillStyle = fill;
    c.fill(path);
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke(path);
  }
}

function oval(c, x, y, rx, ry, color) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
}

function eye(c, x, y, color) {
  oval(c, x, y, 2.8, 3.3, ink);
  oval(c, x + .4, y + .3, 1.6, 2, color);
  oval(c, x + .8, y - .6, .65, .65, '#fff9e7');
  c.save();
  c.translate(x, y);
  shape(c, 'M-3-3L3-1.3 3-2.8-2-4Z', ink, null);
  c.restore();
}

function feet(c, xs, stride, color) {
  xs.forEach((x, i) => {
    c.save();
    c.translate(x, -10);
    c.rotate(stride * (i % 2 ? -1 : 1));
    shape(c, 'M-2 0H2L2 7Q8 8 5 10H0Q-3 10-3 7Z', color);
    c.restore();
  });
}

function chick(c, time, stride) {
  feet(c, [-5, 7], stride, '#de8742');
  shape(c, 'M-8-10Q-17-10-22-19L-16-18-20-25Q-12-24-7-18Z', '#ffb056');
  shape(c, 'M-12-8Q-17-19-8-25Q-5-32 7-31Q19-30 18-19Q20-6 7-4Q-5-2-12-8Z', '#ffd168');
  shape(c, 'M-3-21Q0-27 9-27Q15-25 15-20Q14-12 8-9Q2-8-3-12Z', '#fff0ae', null);
  shape(c, 'M15-21L24-17 16-14Z', '#ff9449');
  shape(c, 'M-12-23Q-6-38 10-33L16-29 13-25 7-29 2-24Z', '#5c9f9a');
  shape(c, 'M-3-32L-1-38 5-35 7-30Z', '#d8f2e5');
  shape(c, 'M-10-26L-5-35 0-31 5-38 11-33 18-29 17-24 10-27 6-23 1-20-5-22Z', '#344754');
  shape(c, 'M-7-26L-3-33 0-28 5-35 9-31 16-28 11-28 6-25 1-23Z', '#a7d5cd', null);
  eye(c, 11, -22, '#ffb143');
  c.save();
  c.translate(-5, -13);
  c.rotate(Math.sin(time * 6) * .13 + stride * .15);
  shape(c, 'M0-7L8-4 7 5 1 10-6 5-7-4Z', '#22696e');
  shape(c, 'M-6-4L-10-7-9-1-6 1M7-3L11-5 10 1 7 3', '#bdd7e0');
  shape(c, 'M0-5L5-1 1 7-4 1Z', '#ffd077', '#fff1bf', .55);
  c.restore();
}

function cat(c, time, stride) {
  c.save();
  c.translate(-12, -13);
  c.rotate(Math.sin(time * 5) * .2);
  shape(c, 'M0-1Q-11 1-15-7Q-18-15-11-19Q-7-20-7-16Q-13-13-10-9Q-6-5 1-6Z', '#4c416c');
  shape(c, 'M-15-13Q-15-18-11-19Q-7-20-7-16L-10-13Z', '#88e6ec', null);
  c.restore();
  feet(c, [-11, -4, 7, 14], stride, '#424168');
  shape(c, 'M-15-10Q-18-21-6-23L7-22Q19-20 17-11Q9-5-9-6Z', '#716797');
  shape(c, 'M-14-20L8-17 5-11-11-14Z', '#2c415c');
  shape(c, 'M-1-22L-3-36 7-30 13-31 20-38 22-25Q28-16 18-13L7-14Q0-16-1-22Z', '#5d588a');
  shape(c, 'M13-30L19-35 19-27Z', '#e584a8', null);
  shape(c, 'M1-22Q9-29 22-25L24-21Q17-17 5-18Z', '#272841');
  shape(c, 'M16-18Q23-20 25-17L21-15 15-15Z', '#ab9fc1', null);
  shape(c, 'M4-15Q12-12 21-14L18-10Q9-8 4-12Z', '#54bfc9');
  shape(c, 'M-11-17L-20-21-25-18-17-17-22-14-11-13Z', '#218895');
  shape(c, 'M-9-20L-6-24 3-23 7-19 1-16-3-17-5-15Z', '#303752', '#98bacb', .8);
  shape(c, 'M16-18L20-17 19-13Z', '#f0ecf6', null);
  eye(c, 16, -23, '#7effe8');
}

function fox(c, time, stride) {
  for (const [angle, color] of [[-.3, '#9f3149'], [.02, '#d4494e'], [.32, '#f87746']]) {
    c.save();
    c.translate(-12, -12);
    c.rotate(angle + Math.sin(time * 5 + angle * 4) * .13);
    shape(c, 'M0 2Q-13 2-20-8Q-24-15-20-20Q-20-14-12-16Q-5-13 0-4Z', color);
    shape(c, 'M-20-20Q-20-14-12-16L-9-12-15-12-13-8Q-22-10-20-20Z', '#ffdf85', null);
    c.restore();
  }
  feet(c, [-11, -3, 9, 14], stride, '#713951');
  shape(c, 'M-17-10Q-18-19-7-22L8-21Q15-24 18-18Q17-7 10-6L-8-7Z', '#e26553');
  shape(c, 'M3-19L8-25 16-22 20-14 14-8 10-12 6-11Z', '#ffe0a0');
  shape(c, 'M4-26L2-40 11-34 16-36 24-42 23-29 28-23 34-20 25-16 14-17 8-21Z', '#f78050');
  shape(c, 'M17-35L23-39 21-31Z', '#943353', null);
  shape(c, 'M15-21L23-24 27-21 34-20 25-16 18-17Z', '#fff0c3', null);
  shape(c, 'M12-31L17-35 19-30 16-26Z', '#ffd277', null);
  shape(c, 'M8-29L13-35 17-34 21-39 20-32 25-31 27-27 20-29 17-25 12-24Z', '#6a2949');
  shape(c, 'M8-24L2-29 4-22-1-19 7-16 8-9 14-13 20-13 16-20Z', '#ffc16c');
  shape(c, 'M27-17L30-18 28-14Z', '#fff4d9', null);
  eye(c, 22, -26, '#fff08e');
}

function owl(c, time) {
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side * 8, -23);
    c.scale(side, 1);
    c.rotate(Math.sin(time * 8) * .38);
    shape(c, 'M0 0Q13-13 25-10L23-3 19-2 19 2 13 1 12 5 6 3Z', '#46508a');
    shape(c, 'M4-1Q13-8 22-8L18-5 14-4 10 0Z', '#a0b1eb', null);
    c.restore();
  }
  shape(c, 'M-11-18Q-15-31-7-37L-1-32 11-37Q17-29 13-18L8-10 1-8-6-11Z', '#53568f');
  shape(c, 'M-11-29Q-7-34 1-29Q9-35 14-29Q17-22 6-17L2-14-1-17Q-14-19-11-29Z', '#e7d9ff');
  shape(c, 'M-10-28L-14-38-6-34 0-35 3-32 12-36 17-31 10-28 3-26-2-28Z', '#2f2d54');
  shape(c, 'M-9-15L-6-8-2-4 1-10 5-5 10-10 11-16 4-14-1-15Z', '#343b67', '#a79cda', .85);
  eye(c, -4, -26, '#ffacff');
  eye(c, 8, -26, '#ffacff');
  shape(c, 'M0-24L6-24 3-19Z', '#efae55');
  shape(c, 'M-7-34L-1-42 3-39 7-44 12-36 8-33Z', '#ecc885');
  shape(c, 'M1-13L4-17 8-13 4-9Z', '#99ffef', '#ecfffc', .75);
}

function dragon(c, time, stride) {
  const flap = Math.sin(time * 7) * .2;
  c.save();
  c.translate(-3, -19);
  c.rotate(-flap);
  shape(c, 'M0 2L-8-19-22-25-16-16-21-11-13-10-11-4-6-4Z', '#743848');
  c.restore();
  shape(c, 'M-9-11Q-24-7-35-14L-29-15-34-20Q-23-16-15-19Z', '#973850');
  feet(c, [-11, 10], stride, '#9d4150');
  shape(c, 'M-17-12Q-19-21-5-22L9-21 18-27 22-18Q15-8 3-7L-10-8Z', '#b74a53');
  shape(c, 'M-9-11Q5-10 17-20L20-16Q13-7 2-7Z', '#ec9666', null);
  c.save();
  c.translate(-2, -19);
  c.rotate(flap);
  shape(c, 'M0 4L-9-17 3-28 4-18 15-22 12-12 19-11 12-5 11 1Z', '#71324e');
  shape(c, 'M-1 1L-6-16 1-23 1-14 12-19 8-9 15-10 9-4 8 0Z', '#ed785c', null);
  shape(c, 'M-1 2L1-14M-1 2L8-9', null, '#a34458', 1);
  c.restore();
  shape(c, 'M10-28L9-41 17-36 19-40 23-37 24-31 32-29 33-23 24-19 14-21Z', '#d05c57');
  shape(c, 'M11-31L6-37 6-44 13-38 17-34ZM19-35L20-46 25-42 24-34Z', '#ffd994');
  shape(c, 'M22-24L32-26 33-23 25-19 22-21Z', '#f8b980', null);
  shape(c, 'M-15-13L-21-20-14-19-11-24-8-21-3-24-2-19-6-14Z', '#703345', '#e88b5c', .9);
  shape(c, 'M16-29L13-35 19-33 24-35 27-31 24-28Z', '#7b3348');
  shape(c, 'M24-21L27-21 25-17ZM30-23L32-24 31-20Z', '#fff1bd', null);
  shape(c, 'M25-31L30-32 34-29', null, '#ffa270', 1);
  eye(c, 22, -30, '#fff082');
}

function qilin(c, time, stride) {
  const flare = Math.sin(time * 6) * .13;
  c.save();
  c.translate(-14, -19);
  c.rotate(flare);
  shape(c, 'M3 5Q-8 8-17 0L-16-5-26-8-21-13-27-20-15-16-9-9-10-16 0-10Z', '#176568', '#4ce6c5', 1);
  shape(c, 'M-21-14L-14-10-10-4-16-6Z', '#a4ffe0', null);
  c.restore();

  feet(c, [-13, -6, 8, 15], stride, '#532d40');
  shape(c, 'M-22-13Q-25-22-16-25L0-25 9-33 20-28 21-18 15-10 8-7-13-8Z', '#53394b');
  shape(c, 'M-21-21L-16-27-6-27-2-23-6-15-16-12-21-16Z', '#b47e47', '#ffd78c', 1);
  shape(c, 'M-15-25L-9-23-15-17-19-19Z', '#ffdf9d', null);
  shape(c, 'M-8-22L-2-27 6-26 10-23 5-16-4-13-9-16Z', '#92603f', '#ffd78c', 1);
  shape(c, 'M6-23L13-29 21-25 19-18 14-11 10-10 8-15 3-16Z', '#b47e47', '#ffd78c', 1);
  shape(c, 'M10-20L15-25 18-22 13-16Z', '#34d8ab', '#c0ffdc', .7);

  c.save();
  c.translate(10, -33);
  c.rotate(flare);
  shape(c, 'M3-12L-4-10-3-15-11-9-8-6-15-1-9 1-14 7-7 6-8 12-2 9 1 14 6 6 10-5Z', '#115b64', '#4ce6c5', 1.05);
  shape(c, 'M2-10L-6-5-3-4-9 1-4 1-6 7 1 2 3 7 6-4Z', '#3ab6a4', null);
  c.restore();

  shape(c, 'M13-38L8-47 8-52 13-48 17-42 19-45 19-51 22-48 22-43 27-46 31-52 33-49 29-42 25-38Z', '#865140', '#ffe6a3', 1.2);
  shape(c, 'M12-39L20-43 25-40 28-35 37-34 38-29 33-25 22-24 18-20 14-23 15-28 10-32Z', '#674044', '#f5c47a', 1.25);
  shape(c, 'M15-38L21-41 26-38 28-34 23-35 19-33 15-34Z', '#dca362', '#ffdf98', .7);
  shape(c, 'M22-29L31-31 37-30 33-26 24-26Z', '#d79662', null);
  shape(c, 'M26-26L29-26 27-22ZM33-27L36-28 34-24Z', '#fff0bb', null);
  shape(c, 'M14-30L8-26 11-30 7-33 12-33Z', '#38dbb0', null);
  eye(c, 24, -34, '#82ffd9');
}

const companions = { chick, cat, fox, owl, dragon, qilin };

export function drawToonPet(c, id, time, moving = false, face = 1) {
  const draw = companions[id];
  if (typeof draw !== 'function' || !Object.hasOwn(companions, id)) return;
  const gait = Math.sin(time * 15);
  const hovering = id === 'owl' || id === 'dragon';
  const bob = hovering ? 2 + Math.sin(time * 5) * 1.5
    : moving ? Math.abs(gait) * 2.3 : Math.sin(time * 3) * .6;
  c.save();
  c.lineJoin = 'round';
  c.lineCap = 'round';
  oval(c, 0, 1, hovering ? 15 : 17, 3.6, '#11192d50');
  c.scale(face, 1);
  c.translate(0, -bob);
  draw(c, time, moving ? gait * .36 : 0);
  c.restore();
}
