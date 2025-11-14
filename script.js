// team-pulse.js - Application complète Team Pulse

class TeamPulseApp {
    constructor() {
        this.currentUser = null;
        this.currentAction = null;
        this.actionTimer = null;
        this.actionTimeLeft = 0;
        
        this.initializeApp();
    }

    initializeApp() {
        // Attendre que le DOM soit complètement chargé
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.setupEventListeners();
                this.checkAuthStatus();
                this.initializeDemoData();
            });
        } else {
            this.setupEventListeners();
            this.checkAuthStatus();
            this.initializeDemoData();
        }
    }

    setupEventListeners() {
        console.log('Setting up event listeners...');
        
        // Navigation entre login et register - avec vérification de null
        this.safeAddEventListener('showRegister', 'click', (e) => {
            e.preventDefault();
            this.showPage('registerPage');
        });
        
        this.safeAddEventListener('showLogin', 'click', (e) => {
            e.preventDefault();
            this.showPage('loginPage');
        });

        // Formulaires d'authentification
        this.safeAddEventListener('loginForm', 'submit', (e) => this.handleLogin(e));
        this.safeAddEventListener('registerForm', 'submit', (e) => this.handleRegister(e));

        // Configuration du profil
        this.safeAddEventListener('startGardeningBtn', 'click', () => this.startGardening());
        
        // Sélection des plantes
        document.querySelectorAll('.plant-option').forEach(option => {
            option.addEventListener('click', function() {
                document.querySelectorAll('.plant-option').forEach(opt => {
                    opt.classList.remove('selected');
                });
                this.classList.add('selected');
            });
        });

        // Actions de bien-être
        document.querySelectorAll('.action-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const action = this.closest('.action-card').getAttribute('data-action');
                window.teamPulse.startAction(action);
            });
        });

        // Boutons du header
        this.safeAddEventListener('showStatsBtn', 'click', () => this.showStatsModal());
        this.safeAddEventListener('showBadgesBtn', 'click', () => this.showBadgesModal());
        this.safeAddEventListener('logoutBtn', 'click', () => this.handleLogout());

        // Actions des modals
        this.safeAddEventListener('completeActionBtn', 'click', () => this.completeAction());
        this.safeAddEventListener('cancelActionBtn', 'click', () => this.cancelAction());
        this.safeAddEventListener('saveGratitudeBtn', 'click', () => this.saveGratitude());

        // Fermer les modals
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', () => this.closeModals());
        });

        // Fermer les modals en cliquant à l'extérieur
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModals();
                }
            });
        });

        // Mot de passe oublié
        const forgotPassword = document.querySelector('.forgot-password');
        if (forgotPassword) {
            forgotPassword.addEventListener('click', (e) => {
                e.preventDefault();
                this.showNotification('Fonctionnalité en cours de développement', 'info');
            });
        }

        console.log('Event listeners setup complete');
    }

    // Méthode utilitaire pour éviter les erreurs null
    safeAddEventListener(elementId, event, handler) {
        const element = document.getElementById(elementId);
        if (element) {
            element.addEventListener(event, handler);
        } else {
            console.warn(`Element with id '${elementId}' not found`);
        }
    }

    initializeDemoData() {
        // Données de démonstration pré-remplies
        const demoUsers = {
            'demo@teampulse.com': {
                password: 'demo123',
                name: 'Alexandre',
                profile: {
                    plantType: 'monstera',
                    points: 150,
                    streak: 5,
                    plantLevel: 2,
                    goals: {
                        pauses: true,
                        hydration: true,
                        exercise: true,
                        mindfulness: false
                    },
                    dailyProgress: {
                        pauses: 1,
                        hydration: 4,
                        exercise: 0,
                        mindfulness: 0,
                        disconnect: 0,
                        gratitude: 0
                    },
                    actionCounts: {
                        pause: 12,
                        hydration: 45,
                        exercise: 8,
                        mindfulness: 3,
                        disconnect: 2,
                        gratitude: 5
                    },
                    badges: [1, 2, 4, 5]
                }
            },
            'test@teampulse.com': {
                password: 'test123',
                name: 'Sophie',
                profile: {
                    plantType: 'fiddle',
                    points: 75,
                    streak: 2,
                    plantLevel: 1,
                    goals: {
                        pauses: true,
                        hydration: true,
                        exercise: false,
                        mindfulness: true
                    },
                    dailyProgress: {
                        pauses: 0,
                        hydration: 2,
                        exercise: 0,
                        mindfulness: 1,
                        disconnect: 0,
                        gratitude: 0
                    },
                    actionCounts: {
                        pause: 5,
                        hydration: 20,
                        exercise: 0,
                        mindfulness: 8,
                        disconnect: 1,
                        gratitude: 3
                    },
                    badges: [1]
                }
            }
        };
        
        localStorage.setItem('teamPulseUsers', JSON.stringify(demoUsers));
        
        // Pré-remplir le formulaire de login après un délai
        setTimeout(() => {
            const loginEmail = document.getElementById('loginEmail');
            const loginPassword = document.getElementById('loginPassword');
            
            if (loginEmail && loginPassword && !this.currentUser) {
                loginEmail.value = 'demo@teampulse.com';
                loginPassword.value = 'demo123';
                console.log('Demo credentials pre-filled');
            }
        }, 1000);
    }

    checkAuthStatus() {
        console.log('Checking authentication status...');
        const userData = localStorage.getItem('teamPulseCurrentUser') || 
                        sessionStorage.getItem('teamPulseCurrentUser');
        
        if (userData) {
            try {
                this.currentUser = JSON.parse(userData);
                console.log('User found:', this.currentUser.name);
                
                if (!this.currentUser.profile.plantType) {
                    this.showPage('setupPage');
                    this.initializeSetupPage();
                } else {
                    this.showPage('gardenPage');
                    this.updateGarden();
                }
                return;
            } catch (error) {
                console.error('Erreur lors du chargement de la session:', error);
                this.handleLogout();
            }
        }
        
        console.log('No user session found, showing login page');
        this.showPage('loginPage');
    }

    handleLogin(e) {
        e.preventDefault();
        console.log('Login attempt...');
        
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        const rememberMe = document.getElementById('rememberMe').checked;

        // Validation
        if (!email || !password) {
            this.showNotification('Veuillez remplir tous les champs', 'error');
            return;
        }

        // Vérification des identifiants
        const users = JSON.parse(localStorage.getItem('teamPulseUsers') || '{}');
        const user = users[email];
        
        if (user && user.password === password) {
            // Connexion réussie
            this.currentUser = {
                email: email,
                name: user.name,
                profile: user.profile
            };

            // Sauvegarder la session
            if (rememberMe) {
                localStorage.setItem('teamPulseCurrentUser', JSON.stringify(this.currentUser));
            } else {
                sessionStorage.setItem('teamPulseCurrentUser', JSON.stringify(this.currentUser));
            }

            console.log('Login successful for:', email);

            // Redirection
            if (!this.currentUser.profile.plantType) {
                this.showPage('setupPage');
                this.initializeSetupPage();
            } else {
                this.showPage('gardenPage');
                this.updateGarden();
            }
            
            this.showNotification('Connexion réussie ! 🌱', 'success');
        } else {
            console.log('Login failed for:', email);
            this.showNotification('Email ou mot de passe incorrect', 'error');
        }
    }

    handleRegister(e) {
        e.preventDefault();
        console.log('Registration attempt...');
        
        const firstName = document.getElementById('registerFirstName').value;
        const lastName = document.getElementById('registerLastName').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('registerConfirmPassword').value;
        const agreeTerms = document.getElementById('agreeTerms').checked;

        // Validation
        if (!firstName || !lastName || !email || !password) {
            this.showNotification('Veuillez remplir tous les champs', 'error');
            return;
        }

        if (password !== confirmPassword) {
            this.showNotification('Les mots de passe ne correspondent pas', 'error');
            return;
        }

        if (!agreeTerms) {
            this.showNotification('Veuillez accepter les conditions d\'utilisation', 'error');
            return;
        }

        // Vérifier si l'email existe déjà
        const users = JSON.parse(localStorage.getItem('teamPulseUsers') || '{}');
        if (users[email]) {
            this.showNotification('Un compte avec cet email existe déjà', 'error');
            return;
        }

        // Créer le nouvel utilisateur
        users[email] = {
            password: password,
            name: firstName,
            profile: {
                plantType: null,
                points: 0,
                streak: 0,
                plantLevel: 1,
                goals: {
                    pauses: true,
                    hydration: true,
                    exercise: false,
                    mindfulness: false
                },
                dailyProgress: {
                    pauses: 0,
                    hydration: 0,
                    exercise: 0,
                    mindfulness: 0,
                    disconnect: 0,
                    gratitude: 0
                },
                actionCounts: {
                    pause: 0,
                    hydration: 0,
                    exercise: 0,
                    mindfulness: 0,
                    disconnect: 0,
                    gratitude: 0
                },
                badges: []
            }
        };

        // Sauvegarder
        localStorage.setItem('teamPulseUsers', JSON.stringify(users));
        
        // Connecter automatiquement
        this.currentUser = {
            email: email,
            name: firstName,
            profile: users[email].profile
        };
        
        sessionStorage.setItem('teamPulseCurrentUser', JSON.stringify(this.currentUser));
        
        console.log('Registration successful for:', email);
        
        this.showPage('setupPage');
        this.initializeSetupPage();
        this.showNotification('Compte créé avec succès ! 🌟', 'success');
    }

    initializeSetupPage() {
        console.log('Initializing setup page...');
        const userNameInput = document.getElementById('userName');
        if (this.currentUser && this.currentUser.name && userNameInput) {
            userNameInput.value = this.currentUser.name;
        }
        
        // Sélectionner la première plante par défaut
        const firstPlant = document.querySelector('.plant-option');
        if (firstPlant) {
            firstPlant.classList.add('selected');
        }
    }

    startGardening() {
        console.log('Starting gardening experience...');
        const userName = document.getElementById('userName').value || this.currentUser.name;
        const selectedPlant = document.querySelector('.plant-option.selected');
        
        if (!selectedPlant) {
            this.showNotification('Veuillez sélectionner une plante', 'error');
            return;
        }
        
        const plantType = selectedPlant.getAttribute('data-plant');
        
        // Mettre à jour le profil
        this.currentUser.name = userName;
        this.currentUser.profile.plantType = plantType;
        
        // Sauvegarder les objectifs
        this.currentUser.profile.goals = {
            pauses: document.getElementById('goalPauses').checked,
            hydration: document.getElementById('goalHydration').checked,
            exercise: document.getElementById('goalExercise').checked,
            mindfulness: document.getElementById('goalMindfulness').checked
        };

        // Sauvegarder
        this.saveUserData();
        
        this.showPage('gardenPage');
        this.updateGarden();
        this.showNotification(`Bienvenue dans votre jardin, ${userName} ! 🌿`, 'success');
    }

    startAction(actionType) {
        console.log('Starting action:', actionType);
        this.currentAction = actionType;
        
        const actionConfig = {
            pause: { duration: 5, title: 'Micro-pause', description: 'Prenez 5 minutes pour vous déconnecter mentalement' },
            hydration: { duration: 0, title: 'Hydratation', description: 'Buvez un verre d\'eau pour vous revitaliser' },
            exercise: { duration: 5, title: 'Mouvement', description: '5 minutes d\'étirements doux pour votre corps' },
            mindfulness: { duration: 2, title: 'Respiration', description: '2 minutes de pleine conscience pour vous recentrer' },
            disconnect: { duration: 30, title: 'Déconnexion', description: '30 minutes sans écrans pour reposer vos yeux et votre esprit' },
            gratitude: { duration: 0, title: 'Gratitude', description: 'Exprimez votre reconnaissance pour les moments positifs' }
        };
        
        const config = actionConfig[actionType];
        
        if (actionType === 'gratitude') {
            this.showGratitudeModal();
            return;
        }
        
        // Mettre à jour le modal
        document.getElementById('actionModalTitle').textContent = config.title;
        document.getElementById('actionModalDescription').textContent = config.description;
        
        // Mettre à jour les conseils
        const tips = this.getActionTips(actionType);
        document.getElementById('actionTips').innerHTML = tips.map(tip => `<p>💡 ${tip}</p>`).join('');
        
        // Configurer le timer
        if (config.duration > 0) {
            this.setupActionTimer(config.duration * 60); // Convertir en secondes
            document.getElementById('completeActionBtn').style.display = 'none';
            document.getElementById('cancelActionBtn').style.display = 'inline-flex';
        } else {
            document.getElementById('timerText').textContent = '✓';
            document.getElementById('completeActionBtn').style.display = 'inline-flex';
            document.getElementById('cancelActionBtn').style.display = 'none';
        }
        
        this.showModal('actionModal');
    }

    getActionTips(actionType) {
        const tips = {
            pause: [
                "Fermez les yeux et respirez profondément",
                "Étirez doucement votre cou et vos épaules",
                "Regardez par la fenêtre et détendez votre regard",
                "Écoutez une musique calme",
                "Faites une mini-méditation de gratitude"
            ],
            exercise: [
                "Levez-vous et étirez vos bras vers le ciel",
                "Faites des rotations douces de la tête",
                "Marchez sur place pendant 1 minute",
                "Faites des étirements des jambes",
                "Pratiquez la respiration carrée"
            ],
            mindfulness: [
                "Concentrez-vous sur votre respiration",
                "Scan corporel : portez attention à chaque partie de votre corps",
                "Pratiquez la gratitude en pensant à 3 choses positives",
                "Observez vos pensées sans jugement",
                "Écoutez les sons autour de vous avec attention"
            ],
            disconnect: [
                "Éteignez les notifications de votre téléphone",
                "Lisez un livre papier pendant quelques minutes",
                "Faites une promenade sans téléphone",
                "Pratiquez le dessin ou le coloriage",
                "Écrivez dans un journal avec un stylo et du papier"
            ]
        };
        
        return tips[actionType] || ["Profitez de ce moment pour vous recentrer"];
    }

    setupActionTimer(duration) {
        this.actionTimeLeft = duration;
        const timerText = document.getElementById('timerText');
        const timerCircle = document.getElementById('timerCircle');
        
        const formatTime = (seconds) => {
            const mins = Math.floor(seconds / 60);
            const secs = seconds % 60;
            return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        };
        
        // Mettre à jour l'affichage
        timerText.textContent = formatTime(this.actionTimeLeft);
        
        // Configurer la progression du cercle
        const circumference = 2 * Math.PI * 45;
        timerCircle.style.strokeDasharray = circumference;
        
        // Arrêter le timer précédent
        if (this.actionTimer) {
            clearInterval(this.actionTimer);
        }
        
        // Démarrer le timer
        this.actionTimer = setInterval(() => {
            this.actionTimeLeft--;
            
            // Mettre à jour l'affichage
            timerText.textContent = formatTime(this.actionTimeLeft);
            
            // Mettre à jour la progression
            const progress = (duration - this.actionTimeLeft) / duration;
            const dashoffset = circumference - (progress * circumference);
            timerCircle.style.strokeDashoffset = dashoffset;
            
            // Temps écoulé
            if (this.actionTimeLeft <= 0) {
                clearInterval(this.actionTimer);
                this.completeAction();
            }
        }, 1000);
    }

    completeAction() {
        if (!this.currentAction) return;
        
        console.log('Completing action:', this.currentAction);
        
        // Arrêter le timer
        if (this.actionTimer) {
            clearInterval(this.actionTimer);
            this.actionTimer = null;
        }
        
        // Points gagnés
        const pointsMap = {
            pause: 10,
            hydration: 5,
            exercise: 15,
            mindfulness: 20,
            disconnect: 25,
            gratitude: 30
        };
        
        const pointsEarned = pointsMap[this.currentAction] || 10;
        
        // Mettre à jour les statistiques
        this.currentUser.profile.points += pointsEarned;
        this.currentUser.profile.dailyProgress[this.currentAction]++;
        this.currentUser.profile.actionCounts[this.currentAction]++;
        
        // Mettre à jour la série
        this.updateStreak();
        
        // Vérifier le niveau
        this.checkLevelUp();
        
        // Vérifier les badges
        this.checkBadges();
        
        // Sauvegarder
        this.saveUserData();
        
        // Mettre à jour l'interface
        this.updateGarden();
        
        // Fermer le modal
        this.closeModals();
        
        // Notification
        this.showNotification(`+${pointsEarned} points ! Votre plante grandit 🌱`, 'success');
        
        this.currentAction = null;
    }

    cancelAction() {
        console.log('Canceling action');
        if (this.actionTimer) {
            clearInterval(this.actionTimer);
            this.actionTimer = null;
        }
        this.closeModals();
        this.currentAction = null;
        this.showNotification('Action annulée', 'info');
    }

    showGratitudeModal() {
        console.log('Showing gratitude modal');
        // Réinitialiser les champs
        ['gratitude1', 'gratitude2', 'gratitude3'].forEach(id => {
            const element = document.getElementById(id);
            if (element) element.value = '';
        });
        
        this.showModal('gratitudeModal');
    }

    saveGratitude() {
        console.log('Saving gratitude entries');
        const gratitude1 = document.getElementById('gratitude1').value;
        const gratitude2 = document.getElementById('gratitude2').value;
        const gratitude3 = document.getElementById('gratitude3').value;
        
        if (!gratitude1 || !gratitude2 || !gratitude3) {
            this.showNotification('Veuillez remplir les trois champs de gratitude', 'error');
            return;
        }
        
        // Sauvegarder les gratitudes
        const gratitudes = [gratitude1, gratitude2, gratitude3];
        const today = new Date().toDateString();
        localStorage.setItem(`teamPulseGratitude_${today}`, JSON.stringify(gratitudes));
        
        // Compter comme une action
        this.currentAction = 'gratitude';
        this.completeAction();
    }

    updateStreak() {
        const today = new Date().toDateString();
        const lastAction = localStorage.getItem('teamPulseLastAction');
        
        if (!lastAction) {
            // Première action
            this.currentUser.profile.streak = 1;
        } else {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            
            if (lastAction === yesterday.toDateString()) {
                // Jour consécutif
                this.currentUser.profile.streak++;
            } else if (lastAction !== today) {
                // Nouvelle série
                this.currentUser.profile.streak = 1;
            }
        }
        
        localStorage.setItem('teamPulseLastAction', today);
    }

    checkLevelUp() {
        const currentLevel = this.currentUser.profile.plantLevel;
        const requiredPoints = currentLevel * 100;
        
        if (this.currentUser.profile.points >= requiredPoints) {
            this.currentUser.profile.plantLevel++;
            this.showNotification(`Félicitations ! Niveau ${this.currentUser.profile.plantLevel} atteint ! 🎉`, 'success');
        }
    }

    checkBadges() {
        const badges = this.getAvailableBadges();
        const profile = this.currentUser.profile;
        
        badges.forEach(badge => {
            if (!profile.badges.includes(badge.id)) {
                let unlocked = false;
                
                switch (badge.requirement.type) {
                    case 'firstAction':
                        unlocked = profile.points > 0;
                        break;
                    case 'totalActions':
                        unlocked = Object.values(profile.actionCounts).reduce((a, b) => a + b, 0) >= badge.requirement.count;
                        break;
                    case 'streak':
                        unlocked = profile.streak >= badge.requirement.count;
                        break;
                    case 'actionCount':
                        unlocked = profile.actionCounts[badge.requirement.action] >= badge.requirement.count;
                        break;
                }
                
                if (unlocked) {
                    profile.badges.push(badge.id);
                    this.showNotification(`Badge débloqué : ${badge.name} 🏆`, 'success');
                }
            }
        });
    }

    getAvailableBadges() {
        return [
            { id: 1, name: "Première Pousse", description: "Complétez votre première action", icon: "fas fa-seedling", requirement: { type: 'firstAction' } },
            { id: 2, name: "Jardinier Assidu", description: "Complétez 10 actions", icon: "fas fa-leaf", requirement: { type: 'totalActions', count: 10 } },
            { id: 3, name: "Série Verte", description: "3 jours consécutifs", icon: "fas fa-fire", requirement: { type: 'streak', count: 3 } },
            { id: 4, name: "Maître de la Pause", description: "20 pauses complétées", icon: "fas fa-coffee", requirement: { type: 'actionCount', action: 'pause', count: 20 } },
            { id: 5, name: "Fontaine Vivante", description: "50 hydratations", icon: "fas fa-tint", requirement: { type: 'actionCount', action: 'hydration', count: 50 } },
            { id: 6, name: "Yoga Master", description: "15 séances d'exercice", icon: "fas fa-running", requirement: { type: 'actionCount', action: 'exercise', count: 15 } }
        ];
    }

    updateGarden() {
        if (!this.currentUser) return;
        
        console.log('Updating garden interface...');
        const profile = this.currentUser.profile;
        
        // Informations utilisateur
        document.getElementById('displayUserName').textContent = this.currentUser.name;
        document.getElementById('userPoints').textContent = profile.points;
        document.getElementById('userStreak').textContent = profile.streak;
        document.getElementById('plantLevel').textContent = profile.plantLevel;
        
        // Progression
        const progressPercentage = (profile.points % 100);
        document.getElementById('growthProgress').style.width = `${progressPercentage}%`;
        document.getElementById('plantGrowth').textContent = `${progressPercentage}%`;
        document.getElementById('nextLevel').textContent = `${(profile.plantLevel * 100) - profile.points} pts`;
        
        // Progression quotidienne
        this.updateDailyProgress();
        
        // Plante visuelle
        this.updatePlantVisual();
        
        // Citation du jour
        this.updateDailyQuote();
    }

    updateDailyProgress() {
        const progress = this.currentUser.profile.dailyProgress;
        const goals = this.currentUser.profile.goals;
        
        const totalGoals = Object.values(goals).filter(Boolean).length;
        const completedGoals = Object.keys(progress).filter(action => 
            goals[action] && progress[action] > 0
        ).length;
        
        document.getElementById('goalsCompleted').textContent = `${completedGoals}/${totalGoals} objectifs`;
        
        // Points de progression
        this.updateProgressDots('pause', progress.pauses, 2);
        this.updateProgressDots('hydration', progress.hydration, 8);
        this.updateProgressDots('exercise', progress.exercise, 1);
    }

    updateProgressDots(type, completed, maxDots) {
        const index = this.getProgressIndex(type);
        const dotsContainer = document.querySelector(`.progress-item:nth-child(${index}) .progress-dots`);
        
        if (dotsContainer) {
            const dots = dotsContainer.querySelectorAll('.dot');
            dots.forEach((dot, i) => {
                if (i < completed && i < maxDots) {
                    dot.classList.add('completed');
                } else {
                    dot.classList.remove('completed');
                }
            });
        }
    }

    getProgressIndex(type) {
        const types = ['pause', 'hydration', 'exercise'];
        return types.indexOf(type) + 1;
    }

    updatePlantVisual() {
        const plantGrowth = document.getElementById('plantGrowthVisual');
        const progressPercentage = (this.currentUser.profile.points % 100);
        
        if (plantGrowth) {
            plantGrowth.style.background = `conic-gradient(var(--success) 0% ${progressPercentage}%, transparent ${progressPercentage}% 100%)`;
        }
    }

    updateDailyQuote() {
        const quotes = [
            "Votre bien-être est un investissement, pas une dépense.",
            "Petit à petit, l'oiseau fait son nid.",
            "Le secret du changement, c'est de concentrer son énergie à créer du nouveau.",
            "Chaque jour est une page blanche, écrivez votre meilleure histoire.",
            "La plus grande gloire n'est pas de ne jamais tomber, mais de se relever à chaque chute.",
            "Le bien-être est un voyage, pas une destination."
        ];
        
        const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
        document.getElementById('dailyQuote').textContent = randomQuote;
    }

    showStatsModal() {
        console.log('Showing stats modal');
        const profile = this.currentUser.profile;
        
        document.getElementById('statsTotalPoints').textContent = profile.points;
        document.getElementById('statsActionsDone').textContent = Object.values(profile.actionCounts).reduce((a, b) => a + b, 0);
        document.getElementById('statsCurrentStreak').textContent = profile.streak;
        document.getElementById('statsPlantLevel').textContent = profile.plantLevel;
        
        this.showModal('statsModal');
    }

    showBadgesModal() {
        console.log('Showing badges modal');
        const badgesGrid = document.getElementById('badgesGrid');
        const badges = this.getAvailableBadges();
        const userBadges = this.currentUser.profile.badges;
        
        if (badgesGrid) {
            badgesGrid.innerHTML = badges.map(badge => `
                <div class="badge-item ${userBadges.includes(badge.id) ? 'unlocked' : 'locked'}">
                    <div class="badge-icon">
                        <i class="${badge.icon}"></i>
                    </div>
                    <div class="badge-name">${badge.name}</div>
                    <div class="badge-desc">${badge.description}</div>
                </div>
            `).join('');
        }
        
        this.showModal('badgesModal');
    }

    handleLogout() {
        console.log('Logging out...');
        this.currentUser = null;
        localStorage.removeItem('teamPulseCurrentUser');
        sessionStorage.removeItem('teamPulseCurrentUser');
        
        this.showPage('loginPage');
        
        // Réinitialiser les formulaires
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        if (loginForm) loginForm.reset();
        if (registerForm) registerForm.reset();
        
        this.showNotification('Déconnexion réussie 👋', 'info');
    }

    saveUserData() {
        if (this.currentUser) {
            console.log('Saving user data...');
            // Mettre à jour les données utilisateur
            const users = JSON.parse(localStorage.getItem('teamPulseUsers') || '{}');
            if (users[this.currentUser.email]) {
                users[this.currentUser.email].profile = this.currentUser.profile;
                localStorage.setItem('teamPulseUsers', JSON.stringify(users));
            }
            
            // Mettre à jour la session
            const currentStorage = localStorage.getItem('teamPulseCurrentUser') ? localStorage : sessionStorage;
            currentStorage.setItem('teamPulseCurrentUser', JSON.stringify(this.currentUser));
        }
    }

    // Méthodes utilitaires
    showPage(pageId) {
        console.log('Showing page:', pageId);
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        const targetPage = document.getElementById(pageId);
        if (targetPage) {
            targetPage.classList.add('active');
        } else {
            console.error('Page not found:', pageId);
        }
    }

    showModal(modalId) {
        console.log('Showing modal:', modalId);
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'block';
        }
    }

    closeModals() {
        console.log('Closing all modals');
        document.querySelectorAll('.modal').forEach(modal => {
            modal.style.display = 'none';
        });
    }

    showNotification(message, type = 'info') {
        console.log('Showing notification:', message);
        // Créer la notification
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: '💡'
        };
        
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">${icons[type] || '💡'}</span>
                <span class="notification-message">${message}</span>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // Animation d'entrée
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
            notification.style.opacity = '1';
        }, 100);
        
        // Animation de sortie
        setTimeout(() => {
            notification.style.transform = 'translateX(400px)';
            notification.style.opacity = '0';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 4000);
    }
}

// Initialiser l'application
console.log('Initializing Team Pulse App...');
window.teamPulse = new TeamPulseApp();