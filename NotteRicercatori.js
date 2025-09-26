const ANALYSIS_DURATION = 8000;
let trees = [];
let illuminationIntervals = [];
let currentForestType = 'malati-sani';
let selectedAudioType = null;
let currentAudio = null;
let coloringInterval = null;

// Cache per mantenere le stesse foreste
let forestCache = {
    'malati-sani': null,
    'uccellini': null
};

//document.addEventListener('contextmenu', event => event.preventDefault());

function generateTreeStructure() {
    const structures = [
        // Albero binario completo
        {
            nodes: [
                { x: 50, y: 15, id: 0 }, // root
                { x: 25, y: 45, id: 1 }, // figlio sinistro
                { x: 75, y: 45, id: 2 }, // figlio destro
                { x: 15, y: 75, id: 3 }, // nipote sx-sx
                { x: 35, y: 75, id: 4 }, // nipote sx-dx
                { x: 65, y: 75, id: 5 }, // nipote dx-sx
                { x: 85, y: 75, id: 6 }  // nipote dx-dx
            ],
            connections: [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]]
        },
        // Albero binario parziale (solo lato sinistro)
        {
            nodes: [
                { x: 50, y: 20, id: 0 }, // root
                { x: 30, y: 50, id: 1 }, // figlio sinistro
                { x: 70, y: 50, id: 2 }, // figlio destro
                { x: 20, y: 80, id: 3 }, // nipote sx-sx
                { x: 40, y: 80, id: 4 }  // nipote sx-dx
            ],
            connections: [[0, 1], [0, 2], [1, 3], [1, 4]]
        },
        // Albero binario parziale (solo lato destro)
        {
            nodes: [
                { x: 50, y: 20, id: 0 }, // root
                { x: 30, y: 50, id: 1 }, // figlio sinistro
                { x: 70, y: 50, id: 2 }, // figlio destro
                { x: 60, y: 80, id: 3 }, // nipote dx-sx
                { x: 80, y: 80, id: 4 }  // nipote dx-dx
            ],
            connections: [[0, 1], [0, 2], [2, 3], [2, 4]]
        },
        // Albero binario sbilanciato (catena sinistra)
        {
            nodes: [
                { x: 50, y: 15, id: 0 }, // root
                { x: 30, y: 40, id: 1 }, // figlio sinistro
                { x: 70, y: 40, id: 2 }, // figlio destro
                { x: 20, y: 65, id: 3 }, // nipote sx-sx
                { x: 10, y: 85, id: 4 }  // pronipote
            ],
            connections: [[0, 1], [0, 2], [1, 3], [3, 4]]
        },
        // Albero binario sbilanciato (catena destra)
        {
            nodes: [
                { x: 50, y: 15, id: 0 }, // root
                { x: 30, y: 40, id: 1 }, // figlio sinistro
                { x: 70, y: 40, id: 2 }, // figlio destro
                { x: 80, y: 65, id: 3 }, // nipote dx-dx
                { x: 90, y: 85, id: 4 }  // pronipote
            ],
            connections: [[0, 1], [0, 2], [2, 3], [3, 4]]
        },
        // Albero binario medio
        {
            nodes: [
                { x: 50, y: 20, id: 0 }, // root
                { x: 25, y: 50, id: 1 }, // figlio sinistro
                { x: 75, y: 50, id: 2 }, // figlio destro
                { x: 15, y: 80, id: 3 }, // nipote sx-sx
                { x: 85, y: 80, id: 4 }  // nipote dx-dx
            ],
            connections: [[0, 1], [0, 2], [1, 3], [2, 4]]
        }
    ];

    return structures[Math.floor(Math.random() * structures.length)];
}

function createTrees(forestType = 'malati-sani') {
    const container = document.getElementById('treesContainer');
    container.innerHTML = ''; // Pulisce il container

    // Se abbiamo già una foresta cached per questo tipo, usala
    if (forestCache[forestType]) {
        trees = forestCache[forestType];
    } else {
        // Crea una nuova foresta e salvala nella cache
        trees = [];
        for (let i = 0; i < 10; i++) {
            trees[i] = generateTreeStructure();
        }
        // Salva una copia PROFONDA nella cache usando JSON
        forestCache[forestType] = JSON.parse(JSON.stringify(trees));
    }

    const isBirdsTheme = forestType === 'uccellini';

    for (let i = 0; i < 10; i++) {
        const treeDiv = document.createElement('div');
        treeDiv.className = 'tree';
        treeDiv.id = `tree-${i}`;

        const treeStructure = trees[i];

        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.classList.add('tree-svg');
        svg.setAttribute('viewBox', '0 0 100 100');

        // Prima disegna i rami (così stanno sotto i nodi)
        treeStructure.connections.forEach((connection, connIndex) => {
            const [fromId, toId] = connection;
            const fromNode = treeStructure.nodes.find(n => n.id === fromId);
            const toNode = treeStructure.nodes.find(n => n.id === toId);

            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.classList.add('tree-branch');
            if (isBirdsTheme) {
                line.classList.add('birds-theme');
            }
            line.setAttribute('x1', fromNode.x);
            line.setAttribute('y1', fromNode.y);
            line.setAttribute('x2', toNode.x);
            line.setAttribute('y2', toNode.y);
            line.dataset.treeId = i;
            line.dataset.connectionId = connIndex;

            svg.appendChild(line);
        });

        // Poi disegna i nodi
        treeStructure.nodes.forEach(node => {
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.classList.add('tree-node');
            if (isBirdsTheme) {
                circle.classList.add('birds-theme');
            }
            circle.setAttribute('cx', node.x);
            circle.setAttribute('cy', node.y);
            circle.setAttribute('r', '4');
            circle.dataset.treeId = i;
            circle.dataset.nodeId = node.id;

            svg.appendChild(circle);
        });

        treeDiv.appendChild(svg);
        container.appendChild(treeDiv);
    }
}

function illuminateTree(treeIndex) {
    // Rimuovi eventuali highlight precedenti per questo albero
    const allNodes = document.querySelectorAll(`[data-tree-id="${treeIndex}"]`);
    allNodes.forEach(element => {
        element.classList.remove('highlighted', 'pulsing');
    });

    const treeStructure = trees[treeIndex];
    const nodes = document.querySelectorAll(`circle[data-tree-id="${treeIndex}"]`);

    if (nodes.length === 0) return;

    // Seleziona un percorso casuale di nodi
    const pathLength = Math.floor(Math.random() * Math.min(4, nodes.length)) + 2;
    const selectedNodeIds = new Set();
    const selectedConnectionIds = new Set();

    // Inizia dalla radice (nodo 0) se esiste
    let currentNodeId = 0;
    selectedNodeIds.add(currentNodeId);

    // Crea un percorso seguendo le connessioni
    for (let step = 0; step < pathLength - 1; step++) {
        const possibleConnections = treeStructure.connections
            .map((conn, index) => ({ connection: conn, index }))
            .filter(({ connection }) =>
                connection.includes(currentNodeId) &&
                !selectedNodeIds.has(connection[0] === currentNodeId ? connection[1] : connection[0])
            );

        if (possibleConnections.length === 0) break;

        const randomConnection = possibleConnections[Math.floor(Math.random() * possibleConnections.length)];
        const nextNodeId = randomConnection.connection[0] === currentNodeId ?
            randomConnection.connection[1] : randomConnection.connection[0];

        selectedNodeIds.add(nextNodeId);
        selectedConnectionIds.add(randomConnection.index);
        currentNodeId = nextNodeId;
    }

    // Anima i nodi e i rami selezionati
    const selectedNodesArray = Array.from(selectedNodeIds);
    const selectedConnectionsArray = Array.from(selectedConnectionIds);

    selectedNodesArray.forEach((nodeId, index) => {
        const node = document.querySelector(`circle[data-tree-id="${treeIndex}"][data-node-id="${nodeId}"]`);
        if (node) {
            setTimeout(() => {
                node.classList.add('highlighted', 'pulsing');
            }, index * 150);
        }
    });

    selectedConnectionsArray.forEach((connId, index) => {
        const branch = document.querySelector(`line[data-tree-id="${treeIndex}"][data-connection-id="${connId}"]`);
        if (branch) {
            setTimeout(() => {
                branch.classList.add('highlighted');
            }, index * 150 + 75);
        }
    });

    // Rimuovi gli highlight dopo 2 secondi
    setTimeout(() => {
        selectedNodesArray.forEach(nodeId => {
            const node = document.querySelector(`circle[data-tree-id="${treeIndex}"][data-node-id="${nodeId}"]`);
            if (node) {
                node.classList.remove('highlighted', 'pulsing');
            }
        });

        selectedConnectionsArray.forEach(connId => {
            const branch = document.querySelector(`line[data-tree-id="${treeIndex}"][data-connection-id="${connId}"]`);
            if (branch) {
                branch.classList.remove('highlighted');
            }
        });
    }, 2000);
}

let tree_timeout = null;
function startRandomIlluminations(duration) {
    // Cancella eventuali illuminazioni precedenti
    illuminationIntervals.forEach(interval => clearInterval(interval));
    illuminationIntervals = [];

    // Crea intervalli casuali per illuminare gli alberi durante l'analisi
    for (let i = 0; i < 10; i++) {
        const interval = setInterval(() => {
            illuminateTree(i);
        }, Math.random() * 2000 + 500); // Intervallo casuale tra 500ms e 2.5s

        illuminationIntervals.push(interval);
    }

    // Ferma le illuminazioni alla fine dell'analisi
    tree_timeout = setTimeout(() => {
        illuminationIntervals.forEach(interval => clearInterval(interval));
        illuminationIntervals = [];
    }, duration * 1000);
}

// Funzione per colorare progressivamente l'immagine dello spettrogramma
function startSpectrogramColoring(duration) {
    const mask = document.querySelector('.spectrogram-mask');
    if (!mask) return;

    // Reset della maschera
    mask.style.background = 'linear-gradient(to right, transparent 0%, rgba(33, 38, 45, 0.95) 0%)';

    // Pulisce l'intervallo precedente se esiste
    if (coloringInterval) {
        clearInterval(coloringInterval);
    }

    let progress = 0;
    const totalSteps = 100;
    const stepDuration = duration * 1000 / totalSteps;

    coloringInterval = setInterval(() => {
        progress++;
        const percentage = (progress / totalSteps) * 100;

        // Aggiorna il gradiente per rivelare progressivamente l'immagine colorata
        mask.style.background = `linear-gradient(to right, transparent ${percentage}%, rgba(33, 38, 45, 0.95) ${percentage}%)`;

        if (progress >= totalSteps) {
            clearInterval(coloringInterval);
            coloringInterval = null;
        }
    }, stepDuration);
}

let reset_timeout = null;
function playSelectedAudio() {
    if (!selectedAudioType) {
        alert('Seleziona prima un audio dalla sidebar!');
        return false;
    }

    try {
        // Crea il percorso del file audio
        const audioPath = `${selectedAudioType}.wav`;
        currentAudio = new Audio(audioPath);

        // Gestisci eventuali errori di caricamento
        currentAudio.onerror = function () {
            console.warn(`Impossibile caricare il file audio: ${audioPath}`);
            alert(`File audio non trovato: ${audioPath}`);
        };

        // Riproduci l'audio
        currentAudio.play().catch(error => {
            console.warn('Errore durante la riproduzione:', error);
        });

        currentAudio.addEventListener("loadeddata", () => {
            // Avvia la linea di scansione
            const scannerLine = document.getElementById('scannerLine');
            const btn = document.getElementById('startBtn');
            const mask = document.querySelector('.spectrogram-mask');

            scannerLine.classList.add('active');
            scannerLine.style = 'animation: scanner ' + (currentAudio.duration + 0.5) + 's linear;';

            // Avvia le illuminazioni casuali degli alberi
            startRandomIlluminations(currentAudio.duration);
            startSpectrogramColoring(currentAudio.duration); // Avvia la colorazione progressiva

            reset_timeout = setTimeout(() => {
                btn.textContent = 'Avvia Audio';
                scannerLine.classList.remove('active');
                scannerLine.style = '';
                mask.style.background = 'linear-gradient(to right, transparent 0%, rgba(33, 38, 45, 0.95) 0%)';
            }, currentAudio.duration * 1000 + 100);
        });

        return true;
    } catch (error) {
        console.warn('Errore durante la creazione dell\'audio:', error);
        return false;
    }
}

function reset(){
    const scannerLine = document.getElementById('scannerLine');
    const btn = document.getElementById('startBtn');
    const mask = document.querySelector('.spectrogram-mask');

    currentAudio.pause();
    currentAudio = null;
    btn.textContent = 'Avvia Audio';

    clearTimeout(reset_timeout);
    clearTimeout(tree_timeout);
    clearInterval(coloringInterval);

    illuminationIntervals.forEach(interval => clearInterval(interval));

    scannerLine.classList.remove('active');
    scannerLine.style = '';
    mask.style.background = 'linear-gradient(to right, transparent 0%, rgba(33, 38, 45, 0.95) 0%)';
}

function startAnalysis() {
    const btn = document.getElementById('startBtn');

    if(currentAudio) {
        reset();
        return;
    }

    // Verifica se è stato selezionato un audio
    if (!selectedAudioType) {
        alert('Seleziona prima un audio dalla sidebar!');
        return;
    }


    btn.textContent = 'Elaborazione Audio...';

    // Avvia la riproduzione dell'audio
    const audioStarted = playSelectedAudio();

    if (!audioStarted) {
        btn.textContent = 'Avvia Audio';
        return;
    }
}

function displaySelectedAudio(audioType, audioName) {
    const displayArea = document.getElementById('audioDisplayArea');
    selectedAudioType = audioType;

    // Crea il percorso dell'immagine
    const imagePath = `${audioType}.png`;

    document.getElementById('info_no_audio').style.display = 'none';

    // Crea il contenuto HTML per l'area di visualizzazione
    displayArea.innerHTML = `
                <div class="spectrogram-container">
                    <img src="${imagePath}" alt="${audioName}" class="audio-image" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
                    <div class="spectrogram-mask"></div>
                    <div class="scanner-line" id="scannerLine"></div>
                    <div class="no-selection" style="display: none;">Immagine non disponibile</div>
                </div>
                <div class="audio-info">🎵 ${audioName}</div>
                <div class="scanner-line" id="scannerLine"></div>
            `;

    if (selectedAudioType.includes('Malati/')){
        document.getElementById('pneumonia-rules').style.display = 'block';
        document.getElementById('healthy-rules').style.display = 'none';
    }
    else{
        document.getElementById('pneumonia-rules').style.display = 'none';
        document.getElementById('healthy-rules').style.display = 'block';
    }
}

function toggleText() {
    const textElement = document.getElementById('hiddenText');
    const button = textElement.nextElementSibling;

    // Aggiorna il testo basandosi sul tipo di audio selezionato
    if (selectedAudioType) {
        if (selectedAudioType.includes('Malati/')) {
            textElement.textContent = 'Malato';
            textElement.style.color = '#ff4444'; // Rosso per malato
        } else if (selectedAudioType.includes('Sani/') || selectedAudioType.includes('Uccellini/')) {
            textElement.textContent = 'Sano';
            textElement.style.color = '#44ff44'; // Verde per sano
        }
    } else {
        textElement.textContent = 'Seleziona un audio';
        textElement.style.color = '#ffffff'; // Bianco di default
    }

    textElement.classList.toggle('show');
    button.textContent = textElement.classList.contains('show') ? 'Nascondi Predizione' : 'Mostra Predizione';
}

function toggleModal() {
    const modal = document.getElementById('helpModal');
    modal.style.display = modal.style.display === 'block' ? 'none' : 'block';
}

function toggleModelFlip() {
    const modelArea = document.getElementById('modelArea');
    modelArea.classList.toggle('flipped');

    // Aggiorna il contenuto in base alla modalità corrente
    const chickenContainer = document.querySelector('.chicken-container');
    //if (currentForestType === 'uccellini') {
    //    chickenContainer.textContent = '🐓 LUMEN RESULT';
    //} else {
    //    chickenContainer.textContent = '🐔 LUMEN RESULT';
    //}
}

function switchForest(forestType) {
    if (currentForestType !== forestType) {
        currentForestType = forestType;

        // Aggiungi un piccolo effetto di transizione
        const container = document.getElementById('treesContainer');
        container.style.opacity = '0.3';
        container.style.transform = 'scale(0.9)';

        setTimeout(() => {
            createTrees(forestType);
            container.style.opacity = '1';
            container.style.transform = 'scale(1)';

            // Aggiorna anche il contenuto del pollo/gallo se la vista è flippata
            const modelArea = document.getElementById('modelArea');
            //if (modelArea.classList.contains('flipped')) {
            //    const chickenContainer = document.querySelector('.chicken-container');
            //    if (forestType === 'uccellini') {
            //        chickenContainer.textContent = '🐓 LUMEN RESULT';
            //    } else {
            //        chickenContainer.textContent = '🐔 LUMEN RESULT';
            //    }
            //}
        }, 300);
    }
}

function toggleCategory(categoryId) {
    const submenu = document.getElementById(`submenu-${categoryId}`);
    const arrow = document.getElementById(`arrow-${categoryId}`);
    const category = document.querySelector(`[onclick="toggleCategory('${categoryId}')"]`);

    // Cambia la foresta quando si clicca su una categoria
    switchForest(categoryId);

    // Toggle del submenu
    submenu.classList.toggle('open');
    arrow.classList.toggle('rotated');
    category.classList.toggle('active');

    // Chiudi gli altri submenu
    const allSubmenus = document.querySelectorAll('.nav-submenu');
    const allArrows = document.querySelectorAll('.arrow');
    const allCategories = document.querySelectorAll('.nav-category');

    allSubmenus.forEach(menu => {
        if (menu.id !== `submenu-${categoryId}`) {
            menu.classList.remove('open');
        }
    });

    allArrows.forEach(arr => {
        if (arr.id !== `arrow-${categoryId}`) {
            arr.classList.remove('rotated');
        }
    });

    allCategories.forEach(cat => {
        if (cat !== category) {
            cat.classList.remove('active');
        }
    });
}

function selectAudio(audioElement) {
    // Rimuovi selezione precedente
    document.querySelectorAll('.sub-item').forEach(item => {
        item.classList.remove('selected');
    });

    if (currentAudio) {
        reset();
    }

    // Seleziona il nuovo audio
    audioElement.classList.add('selected');

    // Ottieni il tipo di audio e il nome
    const audioType = audioElement.dataset.audioType;
    const audioName = audioElement.textContent;

    // Visualizza l'immagine e le informazioni dell'audio selezionato
    displaySelectedAudio(audioType, audioName);
}

// Chiudi modal cliccando fuori
window.onclick = function (event) {
    const modal = document.getElementById('helpModal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }

    const modal2 = document.getElementById('infoModal');
    if (event.target === modal2) {
        modal2.style.display = 'none';
    }
}

// Chiudi modal con la X
document.addEventListener('DOMContentLoaded', function () {
    const closeBtn = document.querySelectorAll('.close');
    if (closeBtn) {
        closeBtn.forEach(item => {item.onclick = function () {
            document.getElementById('helpModal').style.display = 'none';
            document.getElementById('infoModal').style.display = 'none';
        }});
    }
});

window.addEventListener('load', function () {
    createTrees(currentForestType);

    const contentBoxes = document.querySelectorAll('.content-box');
    contentBoxes.forEach((box, index) => {
        box.style.transform = 'translateY(20px)';
        box.style.opacity = '0.7';
        setTimeout(() => {
            box.style.transform = 'translateY(0)';
            box.style.opacity = '1';
        }, index * 200 + 300);
    });

    // Aggiungi event listener per gli audio
    document.querySelectorAll('.sub-item').forEach(item => {
        item.addEventListener('click', function () {
            selectAudio(this);
        });
    });

    t_hover = null;
    document.querySelectorAll('span[class^="freq-"').forEach(item => {
        item.addEventListener('mouseover', function() {
            c = this.className;
            t_hover = setTimeout(function(e) {
                const modal = document.getElementById('infoModal');
                modal.style.display = modal.style.display === 'block' ? 'none' : 'block';
                
                switch(c) {
                    case 'freq-very-low':
                        document.getElementById('infoTitle').innerHTML = 'Frequenze molto basse (164hz)';
                        document.getElementById('infoContent').innerHTML = '<p><strong>Caratteristiche:</strong> Risentono di rumori meccanici corporei (battito cardiaco). Facilmente discriminabili ma potenzialmente poco informative per la diagnosi specifica.</p><p><strong>Rilevanza Clinica:</strong> Bassa - principalmente rumore di fondo biologico</p>';
                        break;
                    case 'freq-low':
                        document.getElementById('infoTitle').innerHTML = 'Frequenze medio basse (295hz, 368hz)';
                        document.getElementById('infoContent').innerHTML = '<p><strong>Caratteristiche:</strong> Zona di estremo interesse clinico! È qui che si sviluppa il classico fischio che distingue polmoni sani da malati.</p><p><strong>Rilevanza Clinica:</strong> MASSIMA - discriminanti estremamente informativi</p><div style="background: rgba(16, 185, 129, 0.1); padding: 15px; border-radius: 8px; margin-top: 15px;"><strong>Focus:</strong> Queste frequenze mostrano i pattern più significativi per la diagnosi</div>';
                        break;
                    case 'freq-med':
                        document.getElementById('infoTitle').innerHTML = 'Frequenze medie (530hz)';
                        document.getElementById('infoContent').innerHTML = '<p><strong>Caratteristiche:</strong> Zona di incertezza. È improbabile che polmoni malati generino frequenze di questa altezza.</p><p><strong>Rilevanza Clinica:</strong> Dubbia - risultati da prendere con cautela</p>';
                        break;
                    case 'freq-high':
                        document.getElementById('infoTitle').innerHTML = 'Frequenze alte (1178hz, 1316hz, 1463hz)';
                        document.getElementById('infoContent').innerHTML = '<p><strong>Caratteristiche:</strong> Troppo alte per essere clinicamente rilevanti. L\'importanza attribuita dal modello è probabilmente dovuta a casualità statistica.</p><p><strong>Rilevanza Clinica:</strong> Nulla - principalmente rumore di fondo</p><div style="background: rgba(239, 68, 68, 0.1); padding: 15px; border-radius: 8px; margin-top: 15px;"><strong>Attenzione:</strong> Proprio su queste frequenze si vede l’importanza dell’estrazione delle regole: la supervisione di un esperto può guidare l’analisi del computer. Senza supervisore il computer, lasciato solo, è troppo esposto ad errori che l’esperienza umana può arginare.</div>';
                        break;
                }
            }, 500);
        })
        item.addEventListener('mouseleave', function() {
            clearTimeout(t_hover)
        })
    })
});
