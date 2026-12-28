document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Background Particles ---
    const bgCanvas = document.getElementById('bg-particles');
    if (bgCanvas) {
        const bgCtx = bgCanvas.getContext('2d');
        let width = bgCanvas.width = window.innerWidth;
        let height = bgCanvas.height = window.innerHeight;
        
        const particles = [];
        for (let i = 0; i < 150; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                r: Math.random() * 1.5,
                dx: (Math.random() - 0.5) * 0.5,
                dy: (Math.random() - 0.5) * 0.5,
            });
        }
        
        function animateBg() {
            requestAnimationFrame(animateBg);
            bgCtx.clearRect(0, 0, width, height);
            bgCtx.fillStyle = '#10b981'; // Emerald sparks
            
            particles.forEach(p => {
                p.x += p.dx;
                p.y += p.dy;
                
                if (p.x < 0 || p.x > width) p.dx *= -1;
                if (p.y < 0 || p.y > height) p.dy *= -1;
                
                bgCtx.beginPath();
                bgCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                bgCtx.fill();
            });
        }
        animateBg();
        
        window.addEventListener('resize', () => {
            width = bgCanvas.width = window.innerWidth;
            height = bgCanvas.height = window.innerHeight;
        });
    }

    // --- 2. Interactive 3D Stand (Hero) ---
    const canvasContainer = document.getElementById('canvas-container');
    let currentModel = null;
    let reqFrameId = null;

    if (canvasContainer && typeof THREE !== 'undefined') {
        const scene = new THREE.Scene();
        
        const camera = new THREE.PerspectiveCamera(45, canvasContainer.clientWidth / canvasContainer.clientHeight, 0.1, 100);
        camera.position.set(0, 0, 5);

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(canvasContainer.clientWidth, canvasContainer.clientHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        canvasContainer.appendChild(renderer.domElement);

        // Controls
        const controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableZoom = false;
        controls.enablePan = false;
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;

        // Lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        scene.add(ambientLight);

        const dirLight = new THREE.DirectionalLight(0xffffff, 1);
        dirLight.position.set(5, 5, 5);
        scene.add(dirLight);

        // Rim Light (Neon Emerald)
        const rimLight = new THREE.DirectionalLight(0x10b981, 2);
        rimLight.position.set(-5, 5, -5);
        scene.add(rimLight);

        const loader = new THREE.GLTFLoader();

        function loadModel(path) {
            if (currentModel) {
                scene.remove(currentModel);
                currentModel = null;
            }
            loader.load(
                path, 
                (gltf) => {
                    currentModel = gltf.scene;
                    
                    // Centering & Scaling via Box3
                    const box = new THREE.Box3().setFromObject(currentModel);
                    const center = box.getCenter(new THREE.Vector3());
                    const size = box.getSize(new THREE.Vector3());
                    const maxDim = Math.max(size.x, size.y, size.z);
                    
                    // Target size ~ 2.2 units
                    const scale = 2.2 / maxDim;
                    currentModel.scale.set(scale, scale, scale);
                    currentModel.position.sub(center.multiplyScalar(scale));

                    // Add metallic reflection tweak if materials exist
                    currentModel.traverse((child) => {
                        if (child.isMesh && child.material) {
                            child.material.metalness = 0.6;
                            child.material.roughness = 0.4;
                        }
                    });

                    scene.add(currentModel);
                },
                undefined,
                (error) => {
                    console.error('Error loading model, showing fallback:', error);
                    createFallbackModel();
                }
            );
        }

        function createFallbackModel() {
            if (currentModel) {
                scene.remove(currentModel);
            }
            
            const fallbackGroup = new THREE.Group();
            
            // Material
            const material = new THREE.MeshStandardMaterial({
                color: 0x888888,
                metalness: 0.9,
                roughness: 0.1,
                emissive: 0x10b981,
                emissiveIntensity: 0.2
            });
            
            // Torus (outer ring)
            const torusGeo = new THREE.TorusGeometry(1, 0.2, 16, 32);
            const torus = new THREE.Mesh(torusGeo, material);
            fallbackGroup.add(torus);
            
            // Cylinder (inner hub)
            const cylinderGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.5, 32);
            const cylinder = new THREE.Mesh(cylinderGeo, material);
            cylinder.rotation.x = Math.PI / 2;
            fallbackGroup.add(cylinder);
            
            // Spokes
            for(let i = 0; i < 6; i++) {
                const spokeGeo = new THREE.CylinderGeometry(0.1, 0.1, 1, 16);
                const spoke = new THREE.Mesh(spokeGeo, material);
                spoke.rotation.z = (Math.PI / 3) * i;
                spoke.rotation.x = Math.PI / 2;
                fallbackGroup.add(spoke);
            }
            
            currentModel = fallbackGroup;
            scene.add(currentModel);
        }

        // Initial load
        const activeTab = document.querySelector('.tab-btn.active');
        if (activeTab) loadModel(activeTab.dataset.model);

        // Tab Switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                loadModel(btn.dataset.model);
            });
        });

        // Animation Loop
        function animate3D() {
            reqFrameId = requestAnimationFrame(animate3D);
            if (currentModel) {
                currentModel.rotation.y += 0.005; // Smooth auto-rotation
            }
            controls.update();
            renderer.render(scene, camera);
        }
        animate3D();

        window.addEventListener('resize', () => {
            if (canvasContainer.clientWidth > 0) {
                camera.aspect = canvasContainer.clientWidth / canvasContainer.clientHeight;
                camera.updateProjectionMatrix();
                renderer.setSize(canvasContainer.clientWidth, canvasContainer.clientHeight);
            }
        });
    }

    // --- 3. Custom Dropdown Logic ---
    const dropdown = document.getElementById('service-dropdown');
    const dropdownList = document.getElementById('service-list');
    const hiddenInput = document.getElementById('hidden-service-input');
    const selectedValue = dropdown?.querySelector('.selected-value');

    if (dropdown && dropdownList) {
        dropdown.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdown.classList.toggle('active');
            dropdownList.classList.toggle('show');
        });

        const items = dropdownList.querySelectorAll('.dropdown-item');
        items.forEach(item => {
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                items.forEach(i => i.classList.remove('selected'));
                item.classList.add('selected');
                
                const val = item.dataset.value;
                selectedValue.textContent = val;
                hiddenInput.value = val;
                
                dropdown.classList.remove('active');
                dropdownList.classList.remove('show');
            });
        });

        // Close on outside click
        document.addEventListener('click', () => {
            dropdown.classList.remove('active');
            dropdownList.classList.remove('show');
        });
    }

    // --- 4. Service Cards Button Logic ---
    const bookBtns = document.querySelectorAll('.btn-book');
    bookBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const serviceName = btn.dataset.service;
            
            // Set in dropdown
            if (dropdownList && selectedValue && hiddenInput) {
                const items = dropdownList.querySelectorAll('.dropdown-item');
                items.forEach(i => i.classList.remove('selected'));
                
                const targetItem = Array.from(items).find(i => i.dataset.value === serviceName);
                if (targetItem) {
                    targetItem.classList.add('selected');
                    selectedValue.textContent = serviceName;
                    hiddenInput.value = serviceName;
                }
            }

            // Smooth scroll to form
            const bookingSection = document.getElementById('booking');
            if (bookingSection) {
                bookingSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // --- 5. Form Submit & Toast Banner ---
    const form = document.getElementById('booking-form');
    const toastBanner = document.getElementById('toast-banner');
    const toastClose = document.querySelector('.toast-close');

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            if (!hiddenInput.value) {
                alert('Пожалуйста, выберите услугу из списка.');
                return;
            }

            // Simulate form submission
            const submitBtn = form.querySelector('.btn-submit');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Отправка...';
            submitBtn.disabled = true;

            setTimeout(() => {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
                form.reset();
                selectedValue.textContent = 'Выберите услугу';
                hiddenInput.value = '';
                if (dropdownList) {
                    dropdownList.querySelectorAll('.dropdown-item').forEach(i => i.classList.remove('selected'));
                }

                // Show toast banner
                if (toastBanner) {
                    toastBanner.style.display = 'block';
                    setTimeout(() => toastBanner.classList.add('show'), 10);
                }
            }, 1000);
        });
    }

    if (toastClose && toastBanner) {
        toastClose.addEventListener('click', () => {
            toastBanner.classList.remove('show');
            setTimeout(() => toastBanner.style.display = 'none', 400);
        });
    }
});
