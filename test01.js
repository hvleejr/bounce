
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
  

  var radius = settings.particleSize;
  var diameter = radius * 2;

  function Particle() {
    this.x = radius + Math.random() * Math.max(0, canvas.width - diameter);
    this.y = radius + Math.random() * Math.max(0, canvas.height - diameter);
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
  
   function distance(a,b){
	  var d = Math.sqrt(Math.pow(a.x-b.x,2) + Math.pow(a.y - b.y,2));
	  return d;
  }
  function dotProduct(a,b){
	  var p;
	  p = a[0]*b[0] + a[1]*b[1];
	  return p;
  }
  function collision(a, b, d){
/* 	  # relative location & velocity vectors
            r_rel = r1 - r2
            v_rel = v1 - v2 */
	  var r_rel = [b.x - a.x, b.y - a.y];
	  var dist = (d !== undefined) ? d : Math.sqrt(dotProduct(r_rel, r_rel));
	  var u_rel;

	  // Guard against exact overlap (dist === 0) to avoid NaN division
	  if (dist === 0) {
		  u_rel = [1, 0];
	  } else {
		  //unit vector of relative location vector
		  u_rel = [r_rel[0] / dist, r_rel[1] / dist];
	  }
	  	  
	  //closing speed along the line between centers (positive when approaching)
	  var s = dotProduct([a.vx - b.vx, a.vy - b.vy], u_rel);
	  //equal masses: f = (1 + restitution)/2, so 1 is a perfect bounce
	  var f = 1;
	  if (s > 0){
		  a.vx -= f * s * u_rel[0];
		  a.vy -= f * s * u_rel[1];
		  b.vx += f * s * u_rel[0];
		  b.vy += f * s * u_rel[1];
	  }
	  
 	  //resolve overlap symmetrically along the collision normal
	  var overlap = diameter - dist;
	  if (overlap > 0){
		  var shift = overlap / 2;
		  a.x -= shift * u_rel[0];
		  a.y -= shift * u_rel[1];
		  b.x += shift * u_rel[0];
		  b.y += shift * u_rel[1];
	  }
  }

  for (var i = 0; i < N; i++) {
    new Particle();
  }

  setInterval(function() {
    // Erase canvas
    context.fillStyle = "rgba(10,10,10,0.8)";
    context.fillRect(0, 0, canvas.width, canvas.height);

		  //collision test
	  for (var i = 0 ; i < N-1; i++){
		  for (var j = i+1; j < N; j++){
			  var d = distance(particles[i],particles[j]);
			  //console.log(d);	
			  if (d <= diameter){
				  //execute collision
				   collision(particles[i], particles[j], d);
				}
			}
		}
		
	for (var i in particles) {
      particles[i].draw();
	}		

  }, 30);

};