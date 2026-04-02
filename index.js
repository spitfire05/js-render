const { loadSTL } = STLParserLib;

console.log(canvas);
const WIDTH = 800;
const HEIGHT = 800;
canvas.width = WIDTH;
canvas.height = HEIGHT;

const ctx = canvas.getContext("2d");

function clear() {
 ctx.fillStyle = "black"
 ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

function point({x, y}) {
  const s = 10;
  ctx.fillStyle = "green";
  ctx.fillRect(x - s/2, y - s/2, s, s);
}

function screen(p) {
  return {
    x: (p.x + 1)/2*canvas.width,
    y: (-1*p.y + 1)/2*canvas.height,
  }
}

function project({x, y, z}) {
  return {
    x: x/z,
    y: y/z,
  }
}

function rotate_xz({x, y, z}, phi) {
  const s = Math.sin(phi);
  const c = Math.cos(phi);
  return {
    x: x * c - z * s,
    y,
    z: x * s + z * c,

  }
}

function rotate_yz({x, y, z}, phi) {
  const s = Math.sin(phi);
  const c = Math.cos(phi);
  return {
    x,
    y: y * c - z * s,
    z: y * s + z * c,

  }
}

function translate_z({x, y, z}, dz) {
  return {
    x,
    y,
    z: z + dz,
  }

}

function line(p1, p2) {
  ctx.strokeStyle = "green";
  ctx.beginPath();
  ctx.moveTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.stroke();
}

const FPS = 60;
let dz = 20;
let angle = 0;

loadSTL('teapot.stl', (mesh) => {
  const {
    vertices,
    facesNormals,
    facesColors,
    edgesIndices,
    boundingBox,
  } = mesh;

  function frame() {
    let dt = 1/FPS;
    // dz += 1*dt; // uncomment to make the model fly away from camera
    angle += 1*Math.PI*dt;
    clear();
    for (let j=0; j<mesh.vertices.length; j+=9) {
      const poly = [
        {x: mesh.vertices[0+j], y: mesh.vertices[1+j], z: mesh.vertices[2+j] },
        {x: mesh.vertices[3+j], y: mesh.vertices[4+j], z: mesh.vertices[5+j] },
        {x: mesh.vertices[6+j], y: mesh.vertices[7+j], z: mesh.vertices[8+j] },
      ]

      // Rotate the model so it fits the scene ("stands" on XZ plane)
      for (let i=0; i< poly.length; ++i) {
        poly[i] = rotate_yz(poly[i], -0.5*Math.PI);
      }

      // Apply animations and transpose to screen space
      const ssp = [ // screen-space polygons
        screen(project(translate_z(rotate_xz(poly[0], angle), dz))),
        screen(project(translate_z(rotate_xz(poly[1], angle), dz))),
        screen(project(translate_z(rotate_xz(poly[2], angle), dz))),
      ]

      // Render
      for (let i=0; i<ssp.length; ++i) {
        // point(ssp[i]);
        line(ssp[i], ssp[(i+1)%ssp.length]);
      }
    }
    setTimeout(frame, 1000 / FPS);
  }
  
  setTimeout(frame, 1000 / FPS);
});

