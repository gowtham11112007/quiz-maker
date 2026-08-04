/**
 * QUIZCRAFT ULTRA-SMOOTH 3D CANVAS BACKGROUND
 * Senior Developer Standard - High Performance WebGL/Canvas 3D Renderer
 */

class Background3D {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.id = 'canvas-3d-bg';
    this.canvas.style.position = 'fixed';
    this.canvas.style.top = '0';
    this.canvas.style.left = '0';
    this.canvas.style.width = '100vw';
    this.canvas.style.height = '100vh';
    this.canvas.style.pointerEvents = 'none';
    this.canvas.style.zIndex = '0';
    this.canvas.style.opacity = '0.7';

    document.body.prepend(this.canvas);
    this.ctx = this.canvas.getContext('2d');

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    
    // Mouse tracking for parallax smooth motion
    this.targetMouseX = 0;
    this.targetMouseY = 0;
    this.mouseX = 0;
    this.mouseY = 0;

    // 3D Nodes & Particles
    this.nodes = [];
    this.numNodes = 45;
    this.shapes = [];

    this.init();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('mousemove', (e) => {
      this.targetMouseX = (e.clientX - this.width / 2) * 0.05;
      this.targetMouseY = (e.clientY - this.height / 2) * 0.05;
    });

    // Create 3D Floating Particles
    for (let i = 0; i < this.numNodes; i++) {
      this.nodes.push({
        x: (Math.random() - 0.5) * this.width * 1.5,
        y: (Math.random() - 0.5) * this.height * 1.5,
        z: Math.random() * 800 + 100,
        radius: Math.random() * 2.5 + 1.5,
        color: i % 3 === 0 ? '#6366f1' : (i % 3 === 1 ? '#a855f7' : '#ec4899'),
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        vz: (Math.random() - 0.5) * 0.4
      });
    }

    // Create 3D Polyhedron Wireframe Shapes (Icosahedron/Cube vertices)
    for (let s = 0; s < 6; s++) {
      this.shapes.push({
        x: (Math.random() - 0.5) * this.width,
        y: (Math.random() - 0.5) * this.height,
        z: Math.random() * 500 + 200,
        rotX: Math.random() * Math.PI,
        rotY: Math.random() * Math.PI,
        rotSpeedX: (Math.random() - 0.5) * 0.008,
        rotSpeedY: (Math.random() - 0.5) * 0.008,
        scale: Math.random() * 40 + 35,
        color: s % 2 === 0 ? 'rgba(99, 102, 241, 0.25)' : 'rgba(168, 85, 247, 0.25)',
        vertices: [
          [-1,-1,-1], [1,-1,-1], [1,1,-1], [-1,1,-1],
          [-1,-1,1],  [1,-1,1],  [1,1,1],  [-1,1,1]
        ],
        edges: [
          [0,1],[1,2],[2,3],[3,0],
          [4,5],[5,6],[6,7],[7,4],
          [0,4],[1,5],[2,6],[3,7]
        ]
      });
    }

    this.animate();
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width;
    this.canvas.height = this.height;
  }

  project3D(x, y, z) {
    const fov = 400;
    const scale = fov / (fov + z);
    const projX = x * scale + this.width / 2 + this.mouseX;
    const projY = y * scale + this.height / 2 + this.mouseY;
    return { x: projX, y: projY, scale };
  }

  animate() {
    // Smooth lerp mouse movement
    this.mouseX += (this.targetMouseX - this.mouseX) * 0.05;
    this.mouseY += (this.targetMouseY - this.mouseY) * 0.05;

    this.ctx.clearRect(0, 0, this.width, this.height);

    // Draw ambient gradient mesh background
    const bgGradient = this.ctx.createRadialGradient(
      this.width / 2 + this.mouseX,
      this.height / 2 + this.mouseY,
      100,
      this.width / 2,
      this.height / 2,
      Math.max(this.width, this.height)
    );
    bgGradient.addColorStop(0, 'rgba(15, 23, 42, 0.8)');
    bgGradient.addColorStop(0.5, 'rgba(9, 13, 22, 0.95)');
    bgGradient.addColorStop(1, '#090d16');
    this.ctx.fillStyle = bgGradient;
    this.ctx.fillRect(0, 0, this.width, this.height);

    // Render 3D Shapes
    this.shapes.forEach(shape => {
      shape.rotX += shape.rotSpeedX;
      shape.rotY += shape.rotSpeedY;

      const projectedVertices = shape.vertices.map(v => {
        // Rotate 3D
        let x = v[0] * shape.scale;
        let y = v[1] * shape.scale;
        let z = v[2] * shape.scale;

        // X rotation
        let y1 = y * Math.cos(shape.rotX) - z * Math.sin(shape.rotX);
        let z1 = y * Math.sin(shape.rotX) + z * Math.cos(shape.rotX);
        // Y rotation
        let x2 = x * Math.cos(shape.rotY) + z1 * Math.sin(shape.rotY);
        let z2 = -x * Math.sin(shape.rotY) + z1 * Math.cos(shape.rotY);

        return this.project3D(x2 + shape.x, y1 + shape.y, z2 + shape.z);
      });

      this.ctx.strokeStyle = shape.color;
      this.ctx.lineWidth = 1.2;

      shape.edges.forEach(edge => {
        const p1 = projectedVertices[edge[0]];
        const p2 = projectedVertices[edge[1]];

        this.ctx.beginPath();
        this.ctx.moveTo(p1.x, p1.y);
        this.ctx.lineTo(p2.x, p2.y);
        this.ctx.stroke();
      });
    });

    // Render & Connect 3D Particles
    for (let i = 0; i < this.nodes.length; i++) {
      const node = this.nodes[i];

      node.x += node.vx;
      node.y += node.vy;
      node.z += node.vz;

      // Bounce bounds
      if (Math.abs(node.x) > this.width) node.vx *= -1;
      if (Math.abs(node.y) > this.height) node.vy *= -1;
      if (node.z < 50 || node.z > 900) node.vz *= -1;

      const proj = this.project3D(node.x, node.y, node.z);

      this.ctx.beginPath();
      this.ctx.arc(proj.x, proj.y, node.radius * proj.scale, 0, Math.PI * 2);
      this.ctx.fillStyle = node.color;
      this.ctx.shadowBlur = 10 * proj.scale;
      this.ctx.shadowColor = node.color;
      this.ctx.fill();
      this.ctx.shadowBlur = 0;

      // Connect close nodes with faint lines
      for (let j = i + 1; j < this.nodes.length; j++) {
        const other = this.nodes[j];
        const dx = node.x - other.x;
        const dy = node.y - other.y;
        const dz = node.z - other.z;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

        if (dist < 180) {
          const otherProj = this.project3D(other.x, other.y, other.z);
          this.ctx.beginPath();
          this.ctx.moveTo(proj.x, proj.y);
          this.ctx.lineTo(otherProj.x, otherProj.y);
          this.ctx.strokeStyle = `rgba(99, 102, 241, ${(1 - dist / 180) * 0.25})`;
          this.ctx.lineWidth = 0.8 * proj.scale;
          this.ctx.stroke();
        }
      }
    }

    requestAnimationFrame(() => this.animate());
  }
}

// Auto-initialize background on DOM Load
document.addEventListener('DOMContentLoaded', () => {
  window.bg3d = new Background3D();
});
