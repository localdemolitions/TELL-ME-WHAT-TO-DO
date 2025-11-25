<script type="module">
  // Import the functions you need from the SDKs you need
  import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
  // TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries

  // Your web app's Firebase configuration
  const firebaseConfig = {
    apiKey: "AIzaSyCYFdcdFc023Y09Ctyd8VH1VxUpbAMH-94",
    authDomain: "tell-me-what-to-do-e59fd.firebaseapp.com",
    databaseURL: "https://tell-me-what-to-do-e59fd-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "tell-me-what-to-do-e59fd",
    storageBucket: "tell-me-what-to-do-e59fd.firebasestorage.app",
    messagingSenderId: "903979864932",
    appId: "1:903979864932:web:b1846fc3b54b3435fda071"
  };

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
</script>
// ============================================
// VOTING SYSTEM CONFIGURATION
// ============================================
const CATEGORIES = {
    activity: {
        name: 'Activity',
        options: ['Run', 'Smoke', 'Paint', 'Doomscroll', 'Night-time routine', 'Surf the web', 'Clean'],
        displayId: 'activity-list',
        voteButtonId: 'vote-activity',
        selectedId: 'your-activity'
    },
    outfit: {
        name: 'Outfit',
        options: ['Casual', 'Formal', 'Costume', 'Sporty', 'Artistic'],
        displayId: 'outfit-list',
        voteButtonId: 'vote-outfit',
        selectedId: 'your-outfit'
    }
};

const ROUND_DURATION = 30 * 60 * 1000; // 30 minutes
const NO_REPEAT_ROUNDS = 3; // Don't repeat within 3 rounds (1.5 hours)

// ============================================
// STATE MANAGEMENT
// ============================================
let state = {
    currentRound: 1,
    roundStartTime: Date.now(),
    history: [],
    currentVotes: {},
    selections: {},
    participantVoteCount: 0,
    deviceId: generateDeviceId()
};

function generateDeviceId() {
    let deviceId = localStorage.getItem('deviceId');
    if (!deviceId) {
        deviceId = 'device_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('deviceId', deviceId);
    }
    return deviceId;
}

// Load state from Firebase
function loadStateFromFirebase() {
    db.ref('voting/state').on('value', (snapshot) => {
        if (snapshot.exists()) {
            const firebaseState = snapshot.val();
            state.currentRound = firebaseState.currentRound || 1;
            state.roundStartTime = firebaseState.roundStartTime || Date.now();
            state.history = firebaseState.history || [];
            state.currentVotes = firebaseState.currentVotes || {};
            
            // Initialize votes if needed
            Object.keys(CATEGORIES).forEach(cat => {
                if (!state.currentVotes[cat]) {
                    state.currentVotes[cat] = {};
                }
                CATEGORIES[cat].options.forEach(opt => {
                    if (!state.currentVotes[cat][opt]) {
                        state.currentVotes[cat][opt] = 0;
                    }
                });
            });
            
            displayOptions();
            updateSelectedVotes();
            displayResults();
            updateHistory();
        } else {
            initializeFirebaseState();
        }
    });

    // Load vote count for this device
    db.ref('voting/deviceVotes/' + state.deviceId).on('value', (snapshot) => {
        if (snapshot.exists()) {
            state.participantVoteCount = snapshot.val().count || 0;
            updateVoteCounter();
        }
    });
}

function initializeFirebaseState() {
    const initialVotes = {};
    Object.keys(CATEGORIES).forEach(cat => {
        initialVotes[cat] = {};
        CATEGORIES[cat].options.forEach(opt => {
            initialVotes[cat][opt] = 0;
        });
    });

    db.ref('voting/state').set({
        currentRound: 1,
        roundStartTime: Date.now(),
        history: [],
        currentVotes: initialVotes
    });
}

function saveVotesToFirebase() {
    db.ref('voting/state/currentVotes').set(state.currentVotes);
    db.ref('voting/state/roundStartTime').set(state.roundStartTime);
    db.ref('voting/state/currentRound').set(state.currentRound);
    db.ref('voting/state/history').set(state.history);
}

function updateDeviceVoteCount() {
    db.ref('voting/deviceVotes/' + state.deviceId).set({
        count: state.participantVoteCount,
        lastVoted: Date.now()
    });
}

// ============================================
// ROUND MANAGEMENT
// ============================================
function checkAndUpdateRound() {
    const timeSinceRoundStart = Date.now() - state.roundStartTime;
    if (timeSinceRoundStart >= ROUND_DURATION) {
        endRound();
    }
}

function endRound() {
    // Determine winners for each category
    const winners = {};
    let hasWinners = false;
    
    Object.keys(CATEGORIES).forEach(cat => {
        const votes = state.currentVotes[cat];
        const maxVotes = Math.max(...Object.values(votes));
        if (maxVotes > 0) {
            const winner = Object.keys(votes).find(opt => votes[opt] === maxVotes);
            winners[cat] = winner;
            hasWinners = true;
        }
    });

    // Record in history if there were votes
    if (hasWinners) {
        state.history.push({
            round: state.currentRound,
            timestamp: new Date().toLocaleTimeString(),
            winners: winners
        });
    }

    // Start new round
    state.currentRound++;
    state.roundStartTime = Date.now();
    
    // Reset votes
    Object.keys(CATEGORIES).forEach(cat => {
        CATEGORIES[cat].options.forEach(opt => {
            state.currentVotes[cat][opt] = 0;
        });
        state.selections[cat] = '';
    });

    // Reset this device's vote count
    state.participantVoteCount = 0;
    updateDeviceVoteCount();

    saveVotesToFirebase();
    displayOptions();
    updateSelectedVotes();
    displayResults();
    updateHistory();
    updateTimer();
}

// ============================================
// DISPLAY FUNCTIONS
// ============================================
function displayOptions() {
    Object.keys(CATEGORIES).forEach(catKey => {
        const category = CATEGORIES[catKey];
        const list = document.getElementById(category.displayId);
        list.innerHTML = '';

        // Get excluded options (last NO_REPEAT_ROUNDS selections)
        const excluded = new Set();
        state.history.slice(-NO_REPEAT_ROUNDS).forEach(entry => {
            if (entry.winners[catKey]) {
                excluded.add(entry.winners[catKey]);
            }
        });

        category.options.forEach(option => {
            const li = document.createElement('li');
            li.textContent = option;
            li.className = state.selections[catKey] === option ? 'selected' : '';
            
            // Mark excluded options
            if (excluded.has(option)) {
                li.classList.add('excluded');
                li.title = 'Recently used - cannot vote for this round';
            }

            li.addEventListener('click', () => {
                if (!excluded.has(option)) {
                    selectOption(catKey, option);
                }
            });
            list.appendChild(li);
        });
    });
}

function selectOption(catKey, option) {
    state.selections[catKey] = option;
    displayOptions();
    updateSelectedVotes();
}

function updateSelectedVotes() {
    Object.keys(CATEGORIES).forEach(catKey => {
        const category = CATEGORIES[catKey];
        const display = document.getElementById(category.selectedId);
        const selected = state.selections[catKey] || 'None';
        display.innerText = `${category.name}: ${selected}`;
    });
}

function displayResults() {
    const resultDiv = document.getElementById('results');
    let html = '<h2>Current Voting</h2>';
    
    Object.keys(CATEGORIES).forEach(catKey => {
        const category = CATEGORIES[catKey];
        const votes = state.currentVotes[catKey];
        html += `<div class="category-results"><h3>${category.name}</h3>`;
        
        const sorted = Object.entries(votes).sort((a, b) => b[1] - a[1]);
        sorted.forEach(([option, count]) => {
            const isLeading = count === Math.max(...Object.values(votes)) && count > 0;
            html += `<div class="vote-row ${isLeading ? 'leading' : ''}">
                        <span>${option}</span>
                        <span class="vote-count">${count}</span>
                     </div>`;
        });
        html += '</div>';
    });
    
    resultDiv.innerHTML = html;
}

function updateHistory() {
    const historyDiv = document.getElementById('history');
    if (!historyDiv) return;
    
    historyDiv.innerHTML = '<h2>History</h2>';
    
    if (state.history.length === 0) {
        historyDiv.innerHTML += '<p>No completed rounds yet</p>';
        return;
    }
    
    // Show last 15 entries
    const recent = state.history.slice(-15).reverse();
    recent.forEach(entry => {
        let html = `<div class="history-entry">
                        <strong>Round ${entry.round}</strong> - ${entry.timestamp}<br>`;
        Object.keys(entry.winners).forEach(catKey => {
            html += `${CATEGORIES[catKey].name}: <span class="history-winner">${entry.winners[catKey]}</span><br>`;
        });
        html += '</div>';
        historyDiv.innerHTML += html;
    });
}

function updateVoteCounter() {
    const counterDiv = document.getElementById('vote-counter');
    const remaining = 4 - state.participantVoteCount;
    counterDiv.innerHTML = `Votes remaining this round: <strong>${remaining} / 4</strong>`;
}

function updateTimer() {
    const timerDiv = document.getElementById('timer');
    if (!timerDiv) return;
    
    const updateTime = () => {
        const elapsed = Date.now() - state.roundStartTime;
        const remaining = Math.max(0, ROUND_DURATION - elapsed);
        const minutes = Math.floor(remaining / 60000);
        const seconds = Math.floor((remaining % 60000) / 1000);
        timerDiv.innerHTML = `<h2>Round ${state.currentRound} - Time Remaining: ${minutes}:${seconds.toString().padStart(2, '0')}</h2>`;
        
        if (remaining <= 0) {
            endRound();
        }
    };
    
    updateTime();
    setInterval(updateTime, 1000);
}

// ============================================
// EVENT LISTENERS
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    loadStateFromFirebase();

    // Voting buttons
    Object.keys(CATEGORIES).forEach(catKey => {
        const category = CATEGORIES[catKey];
        const button = document.getElementById(category.voteButtonId);
        
        button.addEventListener('click', () => {
            const selected = state.selections[catKey];
            if (selected) {
                if (state.participantVoteCount >= 4) {
                    alert('You have reached your 4-vote limit for this round.');
                    return;
                }
                state.currentVotes[catKey][selected]++;
                state.participantVoteCount++;
                state.selections[catKey] = '';
                saveVotesToFirebase();
                updateDeviceVoteCount();
                updateSelectedVotes();
                displayResults();
                updateVoteCounter();
                button.classList.add('voted');
                setTimeout(() => button.classList.remove('voted'), 500);
            } else {
                alert(`Please select a ${category.name.toLowerCase()} to vote for.`);
            }
        });
    });

    // Check for round updates every second
    setInterval(checkAndUpdateRound, 1000);

    // Initial timer setup
    setTimeout(() => {
        updateTimer();
    }, 100);
});

    