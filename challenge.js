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
function loadCurrentQuestion() {
    const question = challengeAudios[currentQuestionIndex];
    
    document.getElementById('currentQuestion').textContent = currentQuestionIndex + 1;
    document.getElementById('progressText').textContent = `Punteggio: ${getUserCorrectCount()}/${currentQuestionIndex}`;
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
function playCurrentAudio() {
    const question = challengeAudios[currentQuestionIndex];
    const btn = document.getElementById('playButton');
    
    if (currentAudio) {
        currentAudio.pause();
        currentAudio = null;
    }
    try {
        const audioPath = `${question.file}.wav`;
        currentAudio = new Audio(audioPath);
        
        btn.disabled = true;
        btn.textContent = '🔄 Caricamento...';
        
        currentAudio.onerror = function() {
            console.warn(`Audio non trovato: ${audioPath}`);
            btn.disabled = false;
            btn.textContent = '🎵 Riproduci Audio';
        };
        currentAudio.addEventListener("loadeddata", () => {
            btn.textContent = '🎵 Riproduzione in corso...';
            
            const scannerLine = document.getElementById('challengeScannerLine');
            scannerLine.classList.add('active');
            scannerLine.style.animation = `scanner ${currentAudio.duration + 0.5}s linear`;
            
            startSpectrogramColoring(currentAudio.duration);
            
            setTimeout(() => {
                btn.disabled = false;
                btn.textContent = '🎵 Riproduci Audio';
                scannerLine.classList.remove('active');
                scannerLine.style.animation = '';
            }, currentAudio.duration * 1000 + 100);
        });
        currentAudio.play().catch(error => {
            console.warn('Errore riproduzione:', error);
            btn.disabled = false;
            btn.textContent = '🎵 Riproduci Audio';
        });
    } catch (error) {
        console.warn('Errore creazione audio:', error);
        btn.disabled = false;
        btn.textContent = '🎵 Riproduci Audio';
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
        const userCorrectIcon = userAnswer === question.correct ? '✅' : '❌';
        const aiCorrectIcon = aiAnswer === question.correct ? '✅' : '❌';
        
        detailsHtml += `
            <div style="display: grid; grid-template-columns: 1fr 2fr 2fr; gap: 15px; padding: 10px; margin: 5px 0; background: rgba(88, 166, 255, 0.1); border-radius: 8px; align-items: center;">
                <div style="font-weight: bold;">Audio ${i+1}</div>
                <div>Tu: ${userAnswer} ${userCorrectIcon}</div>
                <div>IA: ${aiAnswer} ${aiCorrectIcon}</div>
            </div>
        `;
    }
    document.getElementById('aiScore').textContent = aiCorrect;
    document.getElementById('aiAccuracy').textContent = `${Math.round((aiCorrect/5) * 100)}%`;
    document.getElementById('detailedResults').innerHTML = detailsHtml;
    
    // Final message
    const finalMessageEl = document.getElementById('finalMessage');
    if (userCorrect > aiCorrect) {
        finalMessageEl.innerHTML = `
            <div style="background: linear-gradient(135deg, rgba(63, 185, 80, 0.2) 0%, rgba(46, 160, 67, 0.1) 100%); border-left: 4px solid #3fb950;">
                🎉 <strong>Congratulazioni!</strong> Hai superato l'intelligenza artificiale! 
                <br>La tua intuizione umana ha battuto gli algoritmi!
            </div>
        `;
    } else if (userCorrect === aiCorrect) {
        finalMessageEl.innerHTML = `
            <div style="background: linear-gradient(135deg, rgba(255, 212, 59, 0.2) 0%, rgba(246, 191, 38, 0.1) 100%); border-left: 4px solid #f6bf26;">
                🤝 <strong>Pareggio!</strong> Sei alla pari con l'intelligenza artificiale!
                <br>Ottimo risultato, hai dimostrato grande capacità di analisi!
            </div>
        `;
    } else {
        finalMessageEl.innerHTML = `
            <div style="background: linear-gradient(135deg, rgba(31, 111, 235, 0.2) 0%, rgba(88, 166, 255, 0.1) 100%); border-left: 4px solid #58a6ff;">
                🤖 L'intelligenza artificiale ha ottenuto un punteggio migliore questa volta!
                <br>Non preoccuparti, l'analisi audio è complessa anche per gli esperti. Riprova!
            </div>
        `;
    }
    document.getElementsByTagName('h1')[0].style.display = 'none';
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