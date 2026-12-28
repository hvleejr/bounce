
window.onload = function() {

  // Initialise an empty canvas and place it on the page
  var canvas = document.createElement("canvas");
  var context = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);

  window.addEventListener("resize", function() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  });

  var particles = [],
    settings = {
      particleSize: 10
    };
  
  //number of particles
   var N = 500;
  //velocity constants
  var M1 = 5,M2 = 10;
  
  var colors = ["#A0B7DA","#D76C88","#ED1C4D","#890B00","#CEFC00","#82E580"];
  

  var radius = settings.particleSize;
  var diameter = radius * 2;

  function Particle() {
    this.x = radius + Math.random() * Math.max(0, canvas.width - diameter);
    this.y = radius + Math.random() * Math.max(0, canvas.height - diameter);
    this.vx = (Math.random() - 0.5) * M1;
    this.vy = (Math.random() - 0.5) * M2;
    this.color = 0;
  }

  Particle.prototype.move = function() {
    this.x += this.vx;
    this.y += this.vy;

    if (this.x < radius) {
      this.x = radius;
      this.vx = -this.vx;
	  this.color++;
    }
    if (this.x > canvas.width - radius) {
      this.x = canvas.width - radius;
      this.vx = -this.vx;
	  this.color++;
    }
    if (this.y < radius) {
      this.y = radius;
      this.vy = -this.vy;
	  this.color++;
    }
    if (this.y > canvas.height - radius) {
      this.y = canvas.height - radius;
      this.vy = -this.vy;
	  this.color++;
    }
  };

  Particle.prototype.draw = function() {
    context.beginPath();
    context.fillStyle = colors[this.color % colors.length];
    context.arc(this.x, this.y, settings.particleSize, 0, Math.PI * 2, true);
    context.closePath();
    context.fill();
  };

  // dx, dy point from a to b; distSq is their squared distance
  function collision(a, b, dx, dy, distSq) {
    var dist = Math.sqrt(distSq);
    // Unit vector from a to b. Balls in exactly the same spot get an arbitrary
    // direction, so we never divide by zero.
    var ux = dist === 0 ? 1 : dx / dist;
    var uy = dist === 0 ? 0 : dy / dist;

    //closing speed along the line between centers (positive when approaching)
    var s = (a.vx - b.vx) * ux + (a.vy - b.vy) * uy;
    //equal masses: f = (1 + restitution)/2, so 1 is a perfect bounce
    var f = 1;
    if (s > 0) {
      a.vx -= f * s * ux;
      a.vy -= f * s * uy;
      b.vx += f * s * ux;
      b.vy += f * s * uy;
    }

    //resolve overlap symmetrically along the collision normal
    var shift = (diameter - dist) / 2;
    if (shift > 0) {
      a.x -= shift * ux;
      a.y -= shift * uy;
      b.x += shift * ux;
      b.y += shift * uy;
    }
  }

  for (var i = 0; i < N; i++) {
    particles.push(new Particle());
  }

  // Velocities are in pixels per step, so the step length sets the speed.
  // Keep it fixed so the balls move equally fast on any display.
  var STEP_MS = 30;
  // After a pause (such as a hidden tab), don't try to catch up on all of it.
  var MAX_ELAPSED_MS = 100;
  var diameterSq = diameter * diameter;

  function step() {
    //collision test (squared distance avoids Math.sqrt for non-colliding pairs)
    for (var i = 0; i < particles.length - 1; i++) {
      var a = particles[i];
      for (var j = i + 1; j < particles.length; j++) {
        var b = particles[j];
        var dx = b.x - a.x;
        var dy = b.y - a.y;
        var distSq = dx * dx + dy * dy;
        if (distSq <= diameterSq) {
          collision(a, b, dx, dy, distSq);
        }
      }
    }

    for (var k = 0; k < particles.length; k++) {
      particles[k].move();
    }
  }

  function render() {
    // Erase canvas
    context.fillStyle = "rgba(10,10,10,0.8)";
    context.fillRect(0, 0, canvas.width, canvas.height);

    for (var i = 0; i < particles.length; i++) {
      particles[i].draw();
    }
  }

  var lastTime = null;
  var unsimulated = 0;

  function animate(now) {
    if (lastTime !== null) {
      unsimulated += Math.min(now - lastTime, MAX_ELAPSED_MS);
    }
    lastTime = now;

    var stepped = false;
    while (unsimulated >= STEP_MS) {
      step();
      unsimulated -= STEP_MS;
      stepped = true;
    }
    if (stepped) {
      render();
    }

    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);

};
