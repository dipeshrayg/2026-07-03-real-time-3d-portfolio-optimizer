// JavaScript application logic for the 3D Portfolio Optimizer

let scene, camera, renderer, portfolioMesh;
let animationFrameId;
const feedbackElement = document.getElementById('feedback');

// GLSL Shader Materials
let fragmentShader = `
#version 300 es

precision highp float;
out vec4 pc_fragColor;

void main() {
    pc_fragColor = vec4(1.0, 0.8, 0.4, 1.0); // Default champagne-gold color
}
`;

// Vertex Shader
const vertexShader = `
#version 300 es

precision highp float;
in vec3 position;
in vec3 normal;
out vec3 vNormal;

void main() {
    vNormal = normalize(normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

// State
const state = {
  portfolioData: [],
  shaderCode: fragmentShader
};

// Initialize the 3D scene
function initialize3DScene() {
  const container = document.getElementById('visualization');

  // Scene setup
  scene = new THREE.Scene();

  // Camera setup
  camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    1000
  );
  camera.position.set(0, 0, 5);

  // Renderer setup
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  // Lights
  const ambientLight = new THREE.AmbientLight(0x404040, 1.5); // Soft ambient light
  const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
  directionalLight.position.set(5, 10, 7.5);
  directionalLight.castShadow = true;
  scene.add(ambientLight, directionalLight);

  // Portfolio Mesh
  const geometry = new THREE.SphereGeometry(1, 32, 32);
  const material = createShaderMaterial(state.shaderCode);
  portfolioMesh = new THREE.Mesh(geometry, material);
  portfolioMesh.castShadow = true;
  scene.add(portfolioMesh);

  // Resize listener
  window.addEventListener('resize', () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });

  // Start animation loop
  animate();
}

// Create ShaderMaterial
function createShaderMaterial(fragmentShaderCode) {
  try {
    return new THREE.ShaderMaterial({
      vertexShader: vertexShader,
      fragmentShader: fragmentShaderCode,
      transparent: true
    });
  } catch (error) {
    throw new Error('Shader creation failed: ' + error.message);
  }
}

// Animation loop
function animate() {
  animationFrameId = requestAnimationFrame(animate);

  // Rotate the portfolio object for visual effect
  portfolioMesh.rotation.y += 0.01;
  portfolioMesh.rotation.x += 0.005;

  renderer.render(scene, camera);
}

// Apply GLSL Shader
function applyShader() {
  const glslEditor = document.getElementById('glsl-editor');
  const newShaderCode = glslEditor.value.trim();

  feedbackElement.textContent = ''; // Clear previous feedback

  try {
    const newMaterial = createShaderMaterial(newShaderCode);
    portfolioMesh.material.dispose();
    portfolioMesh.material = newMaterial;
    state.shaderCode = newShaderCode;
    console.info('Shader applied successfully!');
    feedbackElement.textContent = 'Shader applied successfully!';

    // Trigger a render update
    renderer.render(scene, camera);
  } catch (error) {
    console.error('Shader compilation error:', error);
    feedbackElement.textContent = 'Shader compilation failed. Please check your GLSL code.';
  }
}

// Portfolio optimization algorithm
function runPortfolioOptimization() {
  feedbackElement.textContent = ''; // Clear previous feedback

  try {
    // Example: Generate mock optimized data
    const optimizedPortfolio = Array.from({ length: 10 }, () => Math.random());

    // Use the optimized data to scale 3D object
    const scalingFactor = optimizedPortfolio.reduce((a, b) => a + b, 0) / optimizedPortfolio.length;
    portfolioMesh.scale.set(1 + scalingFactor, 1 + scalingFactor, 1 + scalingFactor);

    state.portfolioData = optimizedPortfolio;
    console.info('Optimized Portfolio:', optimizedPortfolio);
    feedbackElement.textContent = 'Portfolio optimized successfully!';

    // Trigger a render update
    renderer.render(scene, camera);
  } catch (error) {
    console.error('Optimization failed:', error);
    feedbackElement.textContent = 'Portfolio optimization failed. Please try again.';
  }
}

// Event Listeners
function initializeListeners() {
  const applyShaderButton = document.getElementById('apply-shader');
  const runOptimizationButton = document.getElementById('run-optimization');
  const glslEditor = document.getElementById('glsl-editor');

  applyShaderButton.addEventListener('click', () => {
    applyShader();
  });
  runOptimizationButton.addEventListener('click', () => {
    runPortfolioOptimization();
  });
  glslEditor.addEventListener('input', (e) => {
    state.shaderCode = e.target.value;
  });
}

// Initialize application
window.addEventListener('DOMContentLoaded', () => {
  initialize3DScene();
  initializeListeners();
});