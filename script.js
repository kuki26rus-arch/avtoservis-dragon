document.addEventListener('DOMContentLoaded', () => {
    // --- Gear Rotation on Scroll ---
    const heroGear = document.querySelector('.hero-gear');
    
    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        if (heroGear) {
            heroGear.style.transform = `rotate(${scrollY * 0.15}deg)`;
        }
    });

    // --- Reveal Animations ---
    const observerOptions = { 
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                revealObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

    // --- Calculator Logic ---
    const checkboxes = document.querySelectorAll('.checkbox-grid input');
    const carTypeRadios = document.querySelectorAll('input[name="carType"]');
    const totalPriceDisplay = document.getElementById('totalPrice');

    function updateCalculator() {
        let total = 0;
        checkboxes.forEach(cb => {
            if (cb.checked) total += parseInt(cb.dataset.price);
        });

        const checkedRadio = document.querySelector('input[name="carType"]:checked');
        const multiplier = checkedRadio ? parseFloat(checkedRadio.value) : 1;
        const finalTotal = Math.round(total * multiplier);

        // Animate price number
        animatePrice(finalTotal);
    }

    let currentPrice = 0;
    function animatePrice(target) {
        const duration = 800;
        const start = currentPrice;
        const startTime = performance.now();

        function step(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 4); // easeOutQuart
            
            currentPrice = Math.floor(start + (target - start) * eased);
            totalPriceDisplay.innerText = currentPrice.toLocaleString();

            if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    checkboxes.forEach(cb => cb.addEventListener('change', updateCalculator));
    carTypeRadios.forEach(radio => radio.addEventListener('change', updateCalculator));

    // --- Modal Logic ---
    const modal = document.getElementById('bookingModal');
    const formContent = document.getElementById('formContent');
    const resultScreen = document.getElementById('resultScreen');
    const openModalBtns = document.querySelectorAll('.open-modal');
    const closeModalBtn = document.querySelector('.close-modal');
    const notification = document.getElementById('copyNotification');

    function showNotification(text) {
        if (text) notification.innerText = text;
        notification.classList.add('show');
        setTimeout(() => notification.classList.remove('show'), 3000);
    }

    function copyToClipboard(text) {
        const tempInput = document.createElement('textarea');
        tempInput.value = text;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
    }

    // "Написать в MAX" global buttons
    document.querySelectorAll('.write-max-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            copyToClipboard('89281158077');
            showNotification('Номер 8 (928) 115-80-77 скопирован!');
            setTimeout(() => {
                window.open('https://max.ru', '_blank');
            }, 500);
        });
    });

    openModalBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            modal.style.display = 'flex';
            formContent.style.display = 'block';
            resultScreen.style.display = 'none';
            document.body.style.overflow = 'hidden'; 
            if (btn.dataset.service) {
                modal.querySelector('textarea').value = `Услуга: ${btn.dataset.service}\nХочу записаться на диагностику.`;
            }
        });
    });

    const closeModal = () => {
        modal.style.display = 'none';
        document.body.style.overflow = '';
    };

    closeModalBtn.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    // --- Background Parts Scroll Reveal & Parallax ---
    const bgParts = document.querySelectorAll('.bg-part');
    const partScrollThresholds = [15, 35, 55, 75, 90];
    let lastScrollY = 0;

    function updateBgParts() {
        const scrollY = window.scrollY;
        const viewportHeight = window.innerHeight;
        const scrollPercent = (scrollY / (document.body.scrollHeight - viewportHeight)) * 100;

        bgParts.forEach((part, index) => {
            const threshold = partScrollThresholds[index];
            if (scrollPercent >= threshold - 10) {
                part.classList.add('is-visible');
            }

            const parallaxOffset = (scrollY * 0.05 * (index + 1)) % 30;
            const rotationOffset = (scrollY * 0.02 * (index % 2 === 0 ? 1 : -1)) % 10;
            part.style.transform = `translateY(${parallaxOffset}px) rotate(${rotationOffset}deg)`;
        });

        lastScrollY = scrollY;
    }

    let scrollTicking = false;
    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            requestAnimationFrame(() => {
                updateBgParts();
                scrollTicking = false;
            });
            scrollTicking = true;
        }
    });

    updateBgParts();

    // --- Smart Online Diagnostician Logic ---
    const diagData = {
        radiator: {
            title: "Радиатор и охлаждение",
            symptoms: [
                { text: "Течь антифриза / следы под машиной", cause: "Микротрещины в радиаторе или износ патрубков", price: "от 1 500 ₽", time: "1-2 часа" },
                { text: "Перегрев в пробках", cause: "Засорение сот радиатора или отказ вентилятора", price: "от 3 000 ₽", time: "2-3 часа" },
                { text: "Пар из-под капота", cause: "Критическое давление или разрыв шланга", price: "от 2 500 ₽", time: "1.5 часа" }
            ]
        },
        turbo: {
            title: "Интеркулер и турбина",
            symptoms: [
                { text: "Свист воздуха / потеря тяги", cause: "Нарушение герметичности интеркулера", price: "от 4 000 ₽", time: "3 часа" },
                { text: "Масло в патрубках интеркулера", cause: "Износ турбокомпрессора", price: "от 5 000 ₽", time: "4 часа" },
                { text: "Дым из выхлопной трубы", cause: "Неисправность системы турбонаддува", price: "от 6 000 ₽", time: "5 часов" }
            ]
        },
        engine: {
            title: "Двигатель",
            symptoms: [
                { text: "Неровная работа / плавают обороты", cause: "Проблемы с топливной системой или свечами", price: "от 2 000 ₽", time: "2 часа" },
                { text: "Стук в двигателе", cause: "Проблемы с ГРМ или клапанами", price: "от 8 000 ₽", time: "6 часов" },
                { text: "Повышенный расход масла", cause: "Износ поршневых колец или маслосъемных колпачков", price: "от 10 000 ₽", time: "1-2 дня" }
            ]
        },
        chassis: {
            title: "Ходовая часть",
            symptoms: [
                { text: "Стук при проезде неровностей", cause: "Износ сайлентблоков или амортизаторов", price: "от 1 200 ₽", time: "1 час" },
                { text: "Вибрация на руле", cause: "Дисбаланс колес или проблемы рулевой рейки", price: "от 1 500 ₽", time: "1 час" },
                { text: "Машину тянет в сторону", cause: "Нарушение сход-развала или деформация рычага", price: "от 1 000 ₽", time: "1 час" }
            ]
        }
    };

    let selectedNode = null;
    let selectedSymptom = null;

    const diagSteps = document.querySelectorAll('.diag-step');
    const diagCards = document.querySelectorAll('.diag-card');
    const symptomGrid = document.getElementById('symptomGrid');
    const symptomTitle = document.getElementById('symptomTitle');
    const resCause = document.getElementById('resCause');
    const resPrice = document.getElementById('resPrice');
    const resTime = document.getElementById('resTime');
    const diagBookMax = document.getElementById('diagBookMax');

    function goToStep(step) {
        diagSteps.forEach(s => s.classList.remove('active'));
        document.querySelector(`.diag-step[data-step="${step}"]`).classList.add('active');
    }

    diagCards.forEach(card => {
        card.addEventListener('click', () => {
            selectedNode = card.dataset.node;
            const nodeData = diagData[selectedNode];
            symptomTitle.innerText = `Шаг 2: Что именно происходит с ${nodeData.title.toLowerCase()}?`;
            
            symptomGrid.innerHTML = '';
            nodeData.symptoms.forEach(sym => {
                const symCard = document.createElement('div');
                symCard.className = 'diag-card';
                symCard.innerHTML = `<span>${sym.text}</span>`;
                symCard.addEventListener('click', () => {
                    selectedSymptom = sym;
                    showResult();
                });
                symptomGrid.appendChild(symCard);
            });
            goToStep(2);
        });
    });

    function showResult() {
        resCause.innerText = selectedSymptom.cause;
        resPrice.innerText = selectedSymptom.price;
        resTime.innerText = selectedSymptom.time;
        goToStep(3);
    }

    document.querySelector('.diag-back').addEventListener('click', () => goToStep(1));
    document.querySelector('.diag-reset').addEventListener('click', () => goToStep(1));

    diagBookMax.addEventListener('click', () => {
        const text = `Диагноз с сайта Dragon Service:\nУзел: ${diagData[selectedNode].title}\nСимптом: ${selectedSymptom.text}\nВероятная причина: ${selectedSymptom.cause}\nОриентировочная цена: ${selectedSymptom.price}`;
        copyToClipboard(`${text}\nНомер: 89281158077`);
        showNotification('Диагноз и номер скопированы!');
        setTimeout(() => window.open('https://max.ru', '_blank'), 500);
    });

    // --- Blueprint Parallax ---
    const blueprints = document.querySelectorAll('.blueprint-img');
    window.addEventListener('scroll', () => {
        const y = window.scrollY;
        blueprints.forEach((img, i) => {
            const speed = (i + 1) * 0.1;
            img.style.transform = `translateY(${y * speed}px) rotate(${15 - i * 10}deg)`;
        });
    });

    // --- Form Logic ---
    const orderForm = document.getElementById('orderForm');
    const sendMaxResultBtn = document.getElementById('sendMaxResult');
    let lastGeneratedMessage = '';

    if (orderForm) {
        orderForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(orderForm);
            const name = formData.get('userName');
            const phone = formData.get('userPhone');
            const problem = formData.get('userProblem');

            lastGeneratedMessage = `Здравствуйте, Виталий Владимирович! Заявка с сайта Dragon Service.\nИмя: ${name}\nТелефон: ${phone}\nПроблема: ${problem}`;

            const submitBtn = orderForm.querySelector('button');
            const originalText = submitBtn.innerText;
            submitBtn.innerText = 'ОТПРАВКА...';
            submitBtn.disabled = true;
            
            setTimeout(() => {
                // Switch to result screen
                formContent.style.display = 'none';
                resultScreen.style.display = 'block';
                
                orderForm.reset();
                submitBtn.innerText = originalText;
                submitBtn.disabled = false;
            }, 800);
        });
    }

    if (sendMaxResultBtn) {
        sendMaxResultBtn.addEventListener('click', () => {
            copyToClipboard(`${lastGeneratedMessage}\nНомер: 89281158077`);
            showNotification('Текст заявки и номер 8 (928) 115-80-77 скопированы!');
            setTimeout(() => {
                window.open('https://max.ru', '_blank');
            }, 500);
        });
    }

    // --- Three.js 3D Models Logic ---
    function init3DModel(containerId, loadingId, modelKey, fallbackPath) {
        const container = document.getElementById(containerId);
        const loadingEl = document.getElementById(loadingId);
        if (!container) return;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
        camera.position.set(0, 0, 5);

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(container.clientWidth, container.clientHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.toneMapping = THREE.ReinhardToneMapping;
        renderer.toneMappingExposure = 1.2;
        renderer.outputEncoding = THREE.sRGBEncoding;
        container.appendChild(renderer.domElement);

        // Environment & Lighting
        const pmremGenerator = new THREE.PMREMGenerator(renderer);
        pmremGenerator.compileEquirectangularShader();
        
        if (THREE.RoomEnvironment) {
            const roomEnv = new THREE.RoomEnvironment();
            const envTexture = pmremGenerator.fromScene(roomEnv).texture;
            scene.environment = envTexture;
            // scene.background = envTexture; // Optional: if you want the env visible
        }

        const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 1.5);
        scene.add(hemiLight);

        const frontLight = new THREE.DirectionalLight(0xffffff, 2.0);
        frontLight.position.set(1, 1, 2);
        scene.add(frontLight);

        const backLight = new THREE.DirectionalLight(0xffffff, 2.0);
        backLight.position.set(-1, -1, -2);
        scene.add(backLight);

        // Controls
        const controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 2.0;

        const pivot = new THREE.Group();
        scene.add(pivot);

        const loader = new THREE.GLTFLoader();
        const modelUrl = (window.MODELS_BASE64 && window.MODELS_BASE64[modelKey]) 
            ? window.MODELS_BASE64[modelKey] 
            : fallbackPath;

        loader.load(modelUrl, (gltf) => {
            const model = gltf.scene;
            
            model.traverse((child) => {
                if (child.isMesh) {
                    if (child.material) {
                        child.material.metalness = Math.min(child.material.metalness, 0.6);
                    }
                }
            });

            // Center and scale
            const box = new THREE.Box3().setFromObject(model);
            const center = box.getCenter(new THREE.Vector3());
            const size = box.getSize(new THREE.Vector3());
            
            // Task 1: Offset model inside pivot to center it
            model.position.sub(center);
            pivot.add(model);

            const maxDim = Math.max(size.x, size.y, size.z);
            const scale = 3 / maxDim;
            pivot.scale.set(scale, scale, scale);
            
            if (loadingEl) loadingEl.style.display = 'none';
        }, undefined, (error) => {
            console.error('An error happened while loading the model:', error);
        });

        function animate() {
            requestAnimationFrame(animate);
            controls.update();
            renderer.render(scene, camera);
        }

        animate();

        window.addEventListener('resize', () => {
            camera.aspect = container.clientWidth / container.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(container.clientWidth, container.clientHeight);
        });
    }

    // Initialize Models
    init3DModel('radiatorContainer', 'radiatorLoading', 'radiator', 'assets/radiator.glb');
    init3DModel('suspensionContainer', 'suspensionLoading', 'suspension', 'assets/suspension.glb');
});