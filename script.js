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
            e.preventDefault();
            e.stopPropagation();
            const textToCopy = "8 (928) 115-80-77";
            copyToClipboard(textToCopy);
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
                modal.querySelector('textarea').value = `Услуга: ${btn.dataset.service}\nЗдравствуйте, Виталий Владимирович! Хочу записаться на диагностику.`;
            }
        });
    });

    const closeModal = () => {
        modal.style.display = 'none';
        document.body.style.overflow = '';
    };

    closeModalBtn.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    // --- Smart Online Diagnostician Logic ---
    const diagData = {
        radiator: {
            title: "Радиаторы и интеркулеры",
            symptoms: [
                { text: "Перегрев двигателя", cause: "Засорение сот радиатора или неисправность вентилятора", price: "от 3 000 ₽", time: "2-3 часа" },
                { text: "Течь антифриза", cause: "Микротрещины в бачках или износ патрубков", price: "от 1 500 ₽", time: "1-2 часа" },
                { text: "Потеря герметичности интеркулера", cause: "Разрыв сот или соединений интеркулера", price: "от 2 500 ₽", time: "2 часа" },
                { text: "Забитые соты радиатора", cause: "Накопление грязи и пуха в радиаторной решетке", price: "от 2 000 ₽", time: "1.5 часа" }
            ]
        },
        chassis: {
            title: "Ходовая часть",
            symptoms: [
                { text: "Стуки на кочках", cause: "Износ сайлентблоков, рычагов или стоек стабилизатора", price: "от 1 200 ₽", time: "1 час" },
                { text: "Люфт руля", cause: "Износ рулевых наконечников или тяг", price: "от 1 500 ₽", time: "1.5 часа" },
                { text: "Увод машины в сторону", cause: "Нарушение сход-развала или деформация рычага", price: "от 1 000 ₽", time: "1 час" },
                { text: "Гул подшипников", cause: "Износ ступичного подшипника", price: "от 2 500 ₽", time: "1.5 часа" }
            ]
        },
        engine: {
            title: "Двигатель",
            symptoms: [
                { text: "Троение / Неровная работа", cause: "Проблемы с зажиганием, свечами или катушками", price: "от 2 000 ₽", time: "2 часа" },
                { text: "Потеря тяги", cause: "Засорение фильтров или проблемы с топливной системой", price: "от 3 000 ₽", time: "2-3 часа" },
                { text: "Расход масла", cause: "Износ маслосъемных колпачков или поршневых колец", price: "от 8 000 ₽", time: "1-2 дня" },
                { text: "Посторонние шумы / Check Engine", cause: "Необходима глубокая компьютерная диагностика", price: "от 1 500 ₽", time: "1 час" }
            ]
        },
        awd: {
            title: "Полный привод 4WD",
            symptoms: [
                { text: "Пинки при подключении 4WD", cause: "Износ муфты подключения или проблемы с электроникой", price: "от 5 000 ₽", time: "3-4 часа" },
                { text: "Гул редуктора / раздатки", cause: "Износ подшипников или шестерен трансмиссии", price: "от 7 000 ₽", time: "5 часов" },
                { text: "Вибрация кардана", cause: "Износ крестовин или разбалансировка вала", price: "от 3 500 ₽", time: "2 часа" },
                { text: "Отказ муфты 4WD", cause: "Внутренняя механическая поломка или сгорание насоса", price: "от 10 000 ₽", time: "1 день" }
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
        const target = document.querySelector(`.diag-step[data-step="${step}"]`);
        if (target) target.classList.add('active');
    }

    diagCards.forEach(card => {
        card.addEventListener('click', () => {
            selectedNode = card.dataset.node;
            const nodeData = diagData[selectedNode];
            if (!nodeData) return;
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

    const diagBack = document.querySelector('.diag-back');
    if (diagBack) diagBack.addEventListener('click', () => goToStep(1));
    
    const diagReset = document.querySelector('.diag-reset');
    if (diagReset) diagReset.addEventListener('click', () => goToStep(1));

    if (diagBookMax) {
        diagBookMax.addEventListener('click', () => {
            const text = `Диагноз с сайта Dragon Service:\nУзел: ${diagData[selectedNode].title}\nСимптом: ${selectedSymptom.text}\nВероятная причина: ${selectedSymptom.cause}\nОриентировочная цена: ${selectedSymptom.price}`;
            copyToClipboard(`${text}\nНомер: 8 (928) 115-80-77`);
            showNotification('Диагноз и номер скопированы!');
            setTimeout(() => window.open('https://max.ru', '_blank'), 500);
        });
    }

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
            copyToClipboard(`${lastGeneratedMessage}\nНомер: 8 (928) 115-80-77`);
            showNotification('Текст заявки и номер 8 (928) 115-80-77 скопированы!');
            setTimeout(() => {
                window.open('https://max.ru', '_blank');
            }, 500);
        });
    }

    // --- Toast Banner Logic ---
    const toastBanner = document.getElementById('toastBanner');
    const closeToastBtn = document.querySelector('.close-toast');
    let toastShown = false;

    window.addEventListener('scroll', () => {
        if (toastShown) return;

        const scrollPercent = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
        if (scrollPercent > 45) {
            toastBanner.classList.add('show');
            toastShown = true;
        }
    });

    if (closeToastBtn) {
        closeToastBtn.addEventListener('click', () => {
            toastBanner.classList.remove('show');
        });
    }
});