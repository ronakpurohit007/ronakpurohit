// ============================================
// 🎨 THREE.JS SCENE — Advanced 3D Background
// Morphing geometry, particle nebula, interactive
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;

    // Scene Setup
    const scene = new THREE.Scene();

    // Camera Setup
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 30;

    // Renderer Setup
    const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: false,
        powerPreference: 'low-power'
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(1);

    // ─── 1. Particle Nebula ───
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 120;

    const posArray = new Float32Array(particlesCount * 3);
    const scaleArray = new Float32Array(particlesCount);
    const colorArray = new Float32Array(particlesCount * 3);

    const colors = [
        { r: 0, g: 0.83, b: 1 },       // Cyan
        { r: 0.49, g: 0.23, b: 0.93 },  // Purple
        { r: 0.96, g: 0.45, b: 0.71 },  // Pink
    ];

    for (let i = 0; i < particlesCount; i++) {
        const i3 = i * 3;
        // Spread particles in a sphere-like distribution
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const radius = 30 + Math.random() * 50;

        posArray[i3] = radius * Math.sin(phi) * Math.cos(theta);
        posArray[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        posArray[i3 + 2] = radius * Math.cos(phi);

        scaleArray[i] = Math.random();

        // Random color from palette
        const color = colors[Math.floor(Math.random() * colors.length)];
        colorArray[i3] = color.r;
        colorArray[i3 + 1] = color.g;
        colorArray[i3 + 2] = color.b;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    particlesGeometry.setAttribute('aScale', new THREE.BufferAttribute(scaleArray, 1));
    particlesGeometry.setAttribute('aColor', new THREE.BufferAttribute(colorArray, 3));

    // Advanced Shader Material
    const particlesMaterial = new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 },
            uMouse: { value: new THREE.Vector2(0, 0) }
        },
        vertexShader: `
            uniform float uTime;
            attribute float aScale;
            attribute vec3 aColor;
            varying vec3 vColor;
            varying float vAlpha;

            void main() {
                vec4 modelPosition = modelMatrix * vec4(position, 1.0);

                // Organic floating motion with multiple sine waves
                float wave1 = sin(uTime * 0.3 + modelPosition.x * 0.05) * aScale * 3.0;
                float wave2 = cos(uTime * 0.2 + modelPosition.y * 0.08) * aScale * 2.0;
                float wave3 = sin(uTime * 0.4 + modelPosition.z * 0.03) * aScale * 1.5;

                modelPosition.y += wave1;
                modelPosition.x += wave2;
                modelPosition.z += wave3;

                vec4 viewPosition = viewMatrix * modelPosition;
                vec4 projectedPosition = projectionMatrix * viewPosition;

                gl_Position = projectedPosition;

                // Size attenuation with pulsing
                float pulse = 1.0 + sin(uTime * 2.0 + aScale * 10.0) * 0.3;
                gl_PointSize = 18.0 * aScale * pulse * (1.0 / -viewPosition.z);

                vColor = aColor;
                vAlpha = aScale;
            }
        `,
        fragmentShader: `
            varying vec3 vColor;
            varying float vAlpha;

            void main() {
                // Create soft glowing circle with color
                float dist = distance(gl_PointCoord, vec2(0.5));
                float strength = 0.04 / dist - 0.08;
                strength = clamp(strength, 0.0, 1.0);

                gl_FragColor = vec4(vColor, strength * vAlpha * 0.6);
            }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });

    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    // ─── 2. Floating Icosahedron (Morphing Geometry) ───
    const icoGeometry = new THREE.IcosahedronGeometry(6, 3);
    const icoMaterial = new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 },
            uColor1: { value: new THREE.Color('#00d4ff') },
            uColor2: { value: new THREE.Color('#7c3aed') }
        },
        vertexShader: `
            uniform float uTime;
            varying vec3 vNormal;
            varying vec3 vPosition;
            varying float vDisplacement;

            // Simplex noise approximation
            vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
            vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
            vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
            vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

            float snoise(vec3 v) {
                const vec2 C = vec2(1.0/6.0, 1.0/3.0);
                const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

                vec3 i  = floor(v + dot(v, C.yyy));
                vec3 x0 = v - i + dot(i, C.xxx);

                vec3 g = step(x0.yzx, x0.xyz);
                vec3 l = 1.0 - g;
                vec3 i1 = min(g.xyz, l.zxy);
                vec3 i2 = max(g.xyz, l.zxy);

                vec3 x1 = x0 - i1 + C.xxx;
                vec3 x2 = x0 - i2 + C.yyy;
                vec3 x3 = x0 - D.yyy;

                i = mod289(i);
                vec4 p = permute(permute(permute(
                    i.z + vec4(0.0, i1.z, i2.z, 1.0))
                    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
                    + i.x + vec4(0.0, i1.x, i2.x, 1.0));

                float n_ = 0.142857142857;
                vec3 ns = n_ * D.wyz - D.xzx;
                vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
                vec4 x_ = floor(j * ns.z);
                vec4 y_ = floor(j - 7.0 * x_);
                vec4 x = x_ * ns.x + ns.yyyy;
                vec4 y = y_ * ns.x + ns.yyyy;
                vec4 h = 1.0 - abs(x) - abs(y);
                vec4 b0 = vec4(x.xy, y.xy);
                vec4 b1 = vec4(x.zw, y.zw);
                vec4 s0 = floor(b0)*2.0 + 1.0;
                vec4 s1 = floor(b1)*2.0 + 1.0;
                vec4 sh = -step(h, vec4(0.0));
                vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
                vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
                vec3 p0 = vec3(a0.xy,h.x);
                vec3 p1 = vec3(a0.zw,h.y);
                vec3 p2 = vec3(a1.xy,h.z);
                vec3 p3 = vec3(a1.zw,h.w);
                vec4 norm = taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
                p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
                vec4 m = max(0.6 - vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)), 0.0);
                m = m * m;
                return 42.0 * dot(m*m, vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
            }

            void main() {
                vNormal = normalize(normalMatrix * normal);

                // Morphing displacement using noise
                float displacement = snoise(normal * 1.5 + uTime * 0.4) * 0.8;
                displacement += snoise(normal * 3.0 - uTime * 0.2) * 0.3;

                vec3 newPosition = position + normal * displacement;

                vPosition = newPosition;
                vDisplacement = displacement;

                gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
            }
        `,
        fragmentShader: `
            uniform vec3 uColor1;
            uniform vec3 uColor2;
            uniform float uTime;
            varying vec3 vNormal;
            varying vec3 vPosition;
            varying float vDisplacement;

            void main() {
                // Color mix based on displacement
                float mixFactor = (vDisplacement + 1.0) * 0.5;
                vec3 color = mix(uColor1, uColor2, mixFactor);

                // Fresnel-like edge glow
                vec3 viewDirection = normalize(cameraPosition - vPosition);
                float fresnel = pow(1.0 - max(dot(viewDirection, vNormal), 0.0), 3.0);
                color += fresnel * 0.4;

                // Opacity based on displacement for ethereal look
                float alpha = 0.12 + fresnel * 0.15 + abs(vDisplacement) * 0.08;

                gl_FragColor = vec4(color, alpha);
            }
        `,
        transparent: true,
        wireframe: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide
    });

    const icoMesh = new THREE.Mesh(icoGeometry, icoMaterial);
    icoMesh.position.set(12, -5, -10);
    scene.add(icoMesh);

    // ─── 3. Torus Knot (Floating accent) ───
    const torusGeometry = new THREE.TorusKnotGeometry(3, 0.8, 100, 16, 2, 3);
    const torusMaterial = new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 },
            uColor: { value: new THREE.Color('#f472b6') }
        },
        vertexShader: `
            uniform float uTime;
            varying vec3 vNormal;
            varying vec3 vPosition;

            void main() {
                vNormal = normalize(normalMatrix * normal);
                vPosition = position;

                vec3 pos = position;
                pos += normal * sin(uTime * 0.5 + position.x * 2.0) * 0.15;

                gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
            }
        `,
        fragmentShader: `
            uniform vec3 uColor;
            uniform float uTime;
            varying vec3 vNormal;
            varying vec3 vPosition;

            void main() {
                vec3 viewDirection = normalize(cameraPosition - vPosition);
                float fresnel = pow(1.0 - max(dot(viewDirection, vNormal), 0.0), 2.5);

                float alpha = 0.06 + fresnel * 0.12;
                gl_FragColor = vec4(uColor, alpha);
            }
        `,
        transparent: true,
        wireframe: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });

    const torusMesh = new THREE.Mesh(torusGeometry, torusMaterial);
    torusMesh.position.set(-20, 12, -25);
    torusMesh.visible = false; // Hidden as requested
    scene.add(torusMesh);

    // ─── Mouse Interaction ───
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX / window.innerWidth) * 2 - 1;
        mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
    });

    // ─── Handle Theme Change ───
    window.addEventListener('themeChanged', (e) => {
        const theme = e.detail;
        if (theme === 'dark') {
            icoMaterial.uniforms.uColor1.value.set('#00d4ff');
            icoMaterial.uniforms.uColor2.value.set('#7c3aed');
            torusMaterial.uniforms.uColor.value.set('#f472b6');
        } else {
            icoMaterial.uniforms.uColor1.value.set('#3b82f6');
            icoMaterial.uniforms.uColor2.value.set('#8b5cf6');
            torusMaterial.uniforms.uColor.value.set('#ec4899');
        }
    });

    // ─── Animation Loop (Capped at 30fps) ───
    const clock = new THREE.Clock();
    const fpsInterval = 1000 / 30;
    let lastFrameTime = 0;

    const tick = (now) => {
        requestAnimationFrame(tick);

        const delta = now - lastFrameTime;
        if (delta < fpsInterval) return;
        lastFrameTime = now - (delta % fpsInterval);

        const elapsedTime = clock.getElapsedTime();

        // Update uniforms
        particlesMaterial.uniforms.uTime.value = elapsedTime;
        icoMaterial.uniforms.uTime.value = elapsedTime;
        torusMaterial.uniforms.uTime.value = elapsedTime;

        // Smooth mouse parallax
        targetX += (mouseX * 0.5 - targetX) * 0.05;
        targetY += (mouseY * 0.5 - targetY) * 0.05;

        // Particle rotation
        particlesMesh.rotation.y = elapsedTime * 0.02 + targetX * 0.3;
        particlesMesh.rotation.x = targetY * 0.3;

        // Icosahedron rotation
        icoMesh.rotation.x = elapsedTime * 0.15;
        icoMesh.rotation.y = elapsedTime * 0.1;
        icoMesh.position.y = -5 + Math.sin(elapsedTime * 0.5) * 2;

        // Torus knot rotation
        torusMesh.rotation.x = elapsedTime * 0.2;
        torusMesh.rotation.z = elapsedTime * 0.1;
        torusMesh.position.y = 8 + Math.cos(elapsedTime * 0.3) * 3;

        // Camera subtle sway
        camera.position.x += (targetX * 2 - camera.position.x) * 0.02;
        camera.position.y += (targetY * 2 - camera.position.y) * 0.02;
        camera.lookAt(scene.position);

        // Render
        renderer.render(scene, camera);
    };

    requestAnimationFrame(tick);

    // Handle Resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(1);
    });
});
