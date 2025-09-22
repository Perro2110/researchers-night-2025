let audioList = [
    { file: 'Malati/malato1', correct: 'malata'},
    { file: 'Malati/malato2', correct: 'malata'},
    { file: 'Malati/malato3', correct: 'malata'},
    { file: 'Malati/malato4', correct: 'malata'},
    { file: 'Malati/malato5', correct: 'malata'},
    { file: 'Malati/malato6', correct: 'malata'},
    { file: 'Sani/sano1', correct: 'sana'},
    { file: 'Sani/sano2', correct: 'sana' },
    { file: 'Sani/sano3', correct: 'sana' },
    { file: 'Sani/sano4', correct: 'sana' },
    { file: 'Sani/sano5', correct: 'sana' },
    { file: 'Sani/sano6', correct: 'sana' },
]

if(localStorage.getItem('win') == null) {
    localStorage.setItem('win', 0);
    localStorage.setItem('draw', 0);
    localStorage.setItem('lost', 0);
}

// Challenge data
let challengeAudios = [];
for(let i = 0; i<5; i++) {
    let n = Math.floor(Math.random()*audioList.length);
    challengeAudios[i] = audioList[n];
    challengeAudios[i].name = 'Audio test '+i;
    audioList.splice(n, 1);
}
const opposite = {'sana' : 'malata', 'malata':'sana'};
let currentQuestionIndex = 0;
let userAnswers = [];
let currentAudio = null;
let coloringInterval = null;
function startChallenge() {
    document.getElementsByTagName('h1')[0].style.display = 'block';
    document.getElementById('welcomeScreen').style.display = 'none';
    document.getElementById('challengeScreen').style.display = 'block';
    
    currentQuestionIndex = 0;
    userAnswers = [];
    loadCurrentQuestion();
}

function reset(){
    const scannerLine = document.getElementById('challengeScannerLine');
    const btn = document.getElementById('playButton');
    const text = document.getElementById('playText');
    const mask = document.querySelector('.spectrogram-mask');

    if (currentAudio) {
        currentAudio.pause();
        currentAudio = null;
    }
    btn.disabled = false;
    text.textContent = 'Riproduci Audio';

    clearTimeout(reset_timeout);
    clearInterval(coloringInterval);

    scannerLine.classList.remove('active');
    scannerLine.style = '';
    mask.style.background = 'linear-gradient(to right, transparent 0%, rgba(33, 38, 45, 0.95) 0%)';
}

function loadCurrentQuestion() {
    const question = challengeAudios[currentQuestionIndex];
    
    document.getElementById('currentQuestion').textContent = currentQuestionIndex + 1;
    document.getElementById('challengeImage').src = `${question.file}.png`;
    
    // Reset UI
    document.querySelectorAll('.answer-btn').forEach(btn => {
        btn.style.opacity = '1';
        btn.style.transform = 'scale(1)';
        btn.disabled = false;
    });
    
    document.getElementById('nextButton').style.opacity = '0.5';
    document.getElementById('nextButton').style.cursor = 'not-allowed';
    document.getElementById('nextButton').disabled = true;
    
    document.getElementById('risposte').style.display = 'block';
    document.getElementById('prossimo').style.display = 'none';
    
    // Reset spectrogram mask
    const mask = document.querySelector('.spectrogram-mask');
    if (mask) {
        mask.style.background = 'linear-gradient(to right, transparent 0%, rgba(33, 38, 45, 0.95) 0%)';
    }
}
let reset_timeout = null;
function playCurrentAudio() {
    const question = challengeAudios[currentQuestionIndex];
    const btn = document.getElementById('playButton');
    const text = document.getElementById('playText');
    
    if (currentAudio) {
        currentAudio.pause();
        currentAudio = null;
    }
    try {
        const audioPath = `${question.file}.wav`;
        currentAudio = new Audio(audioPath);
        
        btn.disabled = true;
        text.textContent = 'Caricamento...';
        
        currentAudio.onerror = function() {
            console.warn(`Audio non trovato: ${audioPath}`);
            btn.disabled = false;
            text.textContent = 'Riproduci Audio';
        };
        currentAudio.addEventListener("loadeddata", () => {
            text.textContent = 'Riproduzione in corso...';
            
            const scannerLine = document.getElementById('challengeScannerLine');
            scannerLine.classList.add('active');
            scannerLine.style.animation = `scanner ${currentAudio.duration + 0.5}s linear`;
            
            startSpectrogramColoring(currentAudio.duration);
            
            reset_timeout = setTimeout(() => {
                btn.disabled = false;
                text.textContent = 'Riproduci Audio';
                scannerLine.classList.remove('active');
                scannerLine.style.animation = '';
            }, currentAudio.duration * 1000 + 100);
        });
        currentAudio.play().catch(error => {
            console.warn('Errore riproduzione:', error);
            btn.disabled = false;
            text.textContent = 'Riproduci Audio';
        });
    } catch (error) {
        console.warn('Errore creazione audio:', error);
        btn.disabled = false;
        text.textContent = 'Riproduci Audio';
    }
}
function startSpectrogramColoring(duration) {
    const mask = document.querySelector('.spectrogram-mask');
    if (!mask) return;
    if (coloringInterval) {
        clearInterval(coloringInterval);
    }
    let progress = 0;
    const totalSteps = 100;
    const stepDuration = duration * 1000 / totalSteps;
    coloringInterval = setInterval(() => {
        progress++;
        const percentage = (progress / totalSteps) * 100;
        
        mask.style.background = `linear-gradient(to right, transparent ${percentage}%, rgba(33, 38, 45, 0.95) ${percentage}%)`;
        if (progress >= totalSteps) {
            clearInterval(coloringInterval);
            coloringInterval = null;
        }
    }, stepDuration);
}
function selectAnswer(answer) {
    userAnswers[currentQuestionIndex] = answer;
    
    // Visual feedback
    document.querySelectorAll('.answer-btn').forEach(btn => {
        if (btn.dataset.answer === answer) {
            btn.style.transform = 'scale(1.05)';
            btn.style.boxShadow = '0 0 20px rgba(88, 166, 255, 0.8)';
        } else {
            btn.style.opacity = '0.6';
            btn.disabled = true;
        }
    });
    
    // Enable next button
    document.getElementById('nextButton').style.opacity = '1';
    document.getElementById('nextButton').style.cursor = 'pointer';
    document.getElementById('nextButton').disabled = false;
    document.getElementById('risposte').style.display = 'none';
    document.getElementById('prossimo').style.display = 'block';
}
function nextQuestion() {
    reset();
    currentQuestionIndex++;
    
    if (currentQuestionIndex < challengeAudios.length) {
        loadCurrentQuestion();
    } else {
        showResults();
    }
}
function showResults() {
    document.getElementById('challengeScreen').style.display = 'none';
    document.getElementById('resultsScreen').style.display = 'flex';
    
    const userCorrect = getUserCorrectCount();
    
    let aiCorrect = 0;
    document.getElementById('userScore').textContent = userCorrect;
    document.getElementById('userAccuracy').textContent = `${Math.round((userCorrect/5) * 100)}%`;
    
    // Detailed results
    let detailsHtml = '';
    for (let i = 0; i < challengeAudios.length; i++) {
        const question = challengeAudios[i];
        const userAnswer = userAnswers[i];
        const aiAnswer = Math.random() < 0.98 ? question.correct : 'falso';
        aiCorrect = aiCorrect + (aiAnswer === question.correct ? 1 : 0 );
        const userCorrectIcon = userAnswer === question.correct 
            ? '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#00b803" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check-icon lucide-check"><path d="M20 6 9 17l-5-5"/></svg>' 
            : '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ff2e2e" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x-icon lucide-x"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
        const aiCorrectIcon = aiAnswer === question.correct 
            ? '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#00b803" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check-icon lucide-check"><path d="M20 6 9 17l-5-5"/></svg>' 
            : '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ff2e2e" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x-icon lucide-x"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
        
        detailsHtml += `
            <div style="display: grid; grid-template-columns: 1fr 2fr 2fr; gap: 15px; padding: 10px; margin: 5px 0; background: rgba(88, 166, 255, 0.1); border-radius: 8px; align-items: center;">
                <div style="font-weight: bold;">Audio ${i+1}</div>
                <div style="display:flex;justify-content:space-between;border-left:2px solid #21262d; height:100%;padding-left:6px"><span>Tu: ${userAnswer}</span> ${userCorrectIcon}</div>
                <div style="display:flex;justify-content:space-between;border-left:2px solid #21262d; height:100%;padding-left:6px"><span>IA: ${aiAnswer}</span> ${aiCorrectIcon}</div>
            </div>
        `;
    }
    document.getElementById('aiScore').textContent = aiCorrect;
    document.getElementById('aiAccuracy').textContent = `${Math.round((aiCorrect/5) * 100)}%`;
    document.getElementById('detailedResults').innerHTML = detailsHtml;
    
    // Final message
    const finalMessageEl = document.getElementById('finalMessage');
    if (userCorrect > aiCorrect) {
        win = parseInt(localStorage.getItem('win'));
        win += 1;
        localStorage.setItem('win', win);
        finalMessageEl.innerHTML = `
            <div style="background: linear-gradient(135deg, rgba(63, 185, 80, 0.2) 0%, rgba(46, 160, 67, 0.1) 100%); border-left: 4px solid #3fb950;padding: 20px;">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-party-popper-icon lucide-party-popper"><path d="M5.8 11.3 2 22l10.7-3.79"/><path d="M4 3h.01"/><path d="M22 8h.01"/><path d="M15 2h.01"/><path d="M22 20h.01"/><path d="m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10"/><path d="m22 13-.82-.33c-.86-.34-1.82.2-1.98 1.11c-.11.7-.72 1.22-1.43 1.22H17"/><path d="m11 2 .33.82c.34.86-.2 1.82-1.11 1.98C9.52 4.9 9 5.52 9 6.23V7"/><path d="M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z"/></svg>
                <strong>Congratulazioni!</strong> Hai superato l'intelligenza artificiale! 
                <br>La tua intuizione umana ha battuto gli algoritmi!
                ${getMessage('win', win)}
            </div>
        `;
    } else if (userCorrect === aiCorrect) {
        draw = parseInt(localStorage.getItem('draw'));
        draw += 1;
        localStorage.setItem('draw', draw);
        finalMessageEl.innerHTML = `
            <div style="background: linear-gradient(135deg, rgba(255, 212, 59, 0.2) 0%, rgba(246, 191, 38, 0.1) 100%); border-left: 4px solid #f6bf26;padding: 20px;">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-handshake-icon lucide-handshake"><path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/></svg> 
                <strong>Pareggio!</strong> Sei alla pari con l'intelligenza artificiale!
                <br>Ottimo risultato, hai dimostrato grande capacità di analisi!
                ${getMessage('draw', draw)}
            </div>
        `;
    } else {
        lost = parseInt(localStorage.getItem('lost'));
        lost += 1;
        localStorage.setItem('lost', lost);
        finalMessageEl.innerHTML = `
            <div style="background: linear-gradient(135deg, rgba(31, 111, 235, 0.2) 0%, rgba(88, 166, 255, 0.1) 100%); border-left: 4px solid #58a6ff;padding: 20px;">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-bot-icon lucide-bot"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg> 
                L'intelligenza artificiale ha ottenuto un punteggio migliore questa volta!
                <br>Non preoccuparti, l'analisi audio è complessa anche per gli esperti. Riprova!
                ${getMessage('lost', lost)}
            </div>
        `;
    }
    document.getElementsByTagName('h1')[0].style.display = 'none';
}
function getMessage(type, count) {
    switch(type) {
        case 'win':
            if(count == 1) return '<br><br><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-party-popper-icon lucide-party-popper"><path d="M5.8 11.3 2 22l10.7-3.79"/><path d="M4 3h.01"/><path d="M22 8h.01"/><path d="M15 2h.01"/><path d="M22 20h.01"/><path d="m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10"/><path d="m22 13-.82-.33c-.86-.34-1.82.2-1.98 1.11c-.11.7-.72 1.22-1.43 1.22H17"/><path d="m11 2 .33.82c.34.86-.2 1.82-1.11 1.98C9.52 4.9 9 5.52 9 6.23V7"/><path d="M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z"/></svg> Sembra che tu sei il primo questa sera ad aver vinto complimenti!';
            return `<br><br><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-party-popper-icon lucide-party-popper"><path d="M5.8 11.3 2 22l10.7-3.79"/><path d="M4 3h.01"/><path d="M22 8h.01"/><path d="M15 2h.01"/><path d="M22 20h.01"/><path d="m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10"/><path d="m22 13-.82-.33c-.86-.34-1.82.2-1.98 1.11c-.11.7-.72 1.22-1.43 1.22H17"/><path d="m11 2 .33.82c.34.86-.2 1.82-1.11 1.98C9.52 4.9 9 5.52 9 6.23V7"/><path d="M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z"/></svg> Sei il ${count}° ad aver vinto questa sera!`;

        case 'draw':
            return `<br><br>Altre ${count-1} persone sono riuscite a pareggiare questa sera`;

        case 'lost':
            return `<br><br>Non ti scoraggiare, altre ${count-1} persone hanno provato a vincere questa sera senza successo`;
    }
}
function getUserCorrectCount() {
    let count = 0;
    for (let i = 0; i < userAnswers.length; i++) {
        if (userAnswers[i] === challengeAudios[i].correct) {
            count++;
        }
    }
    return count;
}
function getAiCorrectCount() {
    let count = 0;
    for (let i = 0; i < challengeAudios.length; i++) {
        if (aiPredictions[i] === challengeAudios[i].correct) {
            count++;
        }
    }
    return count;
}
function restartChallenge() {
    document.getElementById('resultsScreen').style.display = 'none';
    document.getElementById('welcomeScreen').style.display = 'block';
    
    currentQuestionIndex = 0;
    userAnswers = [];
    if (currentAudio) {
        currentAudio.pause();
        currentAudio = null;
    }
}
function goHome() {
    window.location.href = 'NotteRicercatori.html';
}