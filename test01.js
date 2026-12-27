
window.onload = function() {

  // Initialise an empty canvas and place it on the page
  var canvas = document.createElement("canvas");
  var context = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);

  var particles = {},
    particleIndex = -1,
    size = 20;
  settings = {
    density: 20,
    particleSize: 10,
    gravity: 0
  };
  
  //number of particles
   var N = 500;
  //velocity constants
  var M1 = 5,M2 = 10;
  
  var colors = ["#A0B7DA","#D76C88","#ED1C4D","#890B00","#CEFC00","#82E580"];
  

  function Particle() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.vx = (Math.random()-0.5) * M1;
    this.vy = (Math.random()-0.5) * M2;
	this.color = 0;

    particleIndex++;
    particles[particleIndex] = this;
    this.id = particleIndex;
  }

  Particle.prototype.draw = function() {
    this.x += this.vx;
    this.y += this.vy;

    if (this.x < size) {
      this.x = size;
      this.vx = -this.vx;
	  this.color++;
    }
    if (this.x > canvas.width - size) {
      this.x = canvas.width - size;
      this.vx = -this.vx;
	  this.color++;
    }
    if (this.y < size) {
      this.y = size;
      this.vy = -this.vy;
	  this.color++;
    }
    if (this.y > canvas.height - size) {
      this.y = canvas.height - size;
      this.vy = -this.vy;
	  this.color++;
    }

    
    context.beginPath();
    context.fillStyle = colors[this.color % 6]
    context.arc(this.x, this.y, settings.particleSize, 0, Math.PI * 2, true);
    context.closePath();
    context.fill();
  }
  
  Particle.prototype.collide = function(){
	  this.color++;
	  this.vx = -this.vx;
	  this.vy = -this.vy;
	  //console.log("collide");
  }
  
  function collision(a, b, dx, dy, distSq){
	  if (distSq === 0) {
		  return;
	  }
	  var dist = Math.sqrt(distSq);
	  var ux = dx / dist;
	  var uy = dy / dist;

	  //closing speed along the line between centers (positive when approaching)
	  var s = (a.vx - b.vx) * ux + (a.vy - b.vy) * uy;
	  //equal masses: f = (1 + restitution)/2, so 1 is a perfect bounce
	  var f = 1;
	  if (s > 0){
		  a.vx -= f * s * ux;
		  a.vy -= f * s * uy;
		  b.vx += f * s * ux;
		  b.vy += f * s * uy;
	  }
	  
 	  //update positions
	  var f2 = 0.1;
	  a.x += (a.x - b.x)*f2;
	  a.y += (a.y - b.y)*f2;
	  b.x += (b.x - a.x)*f2;
	  b.y += (b.y - a.y)*f2; 
  }

  for (var i = 0; i < N; i++) {
    new Particle();
  }

  var minDist = 20;
  var minDistSq = minDist * minDist;

  function animate() {
    // Erase canvas
    context.fillStyle = "rgba(10,10,10,0.8)";
    context.fillRect(0, 0, canvas.width, canvas.height);

    //collision test (squared distance avoids Math.sqrt for non-colliding pairs)
    for (var i = 0; i < N - 1; i++) {
      var a = particles[i];
      for (var j = i + 1; j < N; j++) {
        var b = particles[j];
        var dx = b.x - a.x;
        var dy = b.y - a.y;
        var distSq = dx * dx + dy * dy;
        if (distSq <= minDistSq) {
          collision(a, b, dx, dy, distSq);
        }
      }
    }

    for (var k in particles) {
      particles[k].draw();
    }

    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);

};