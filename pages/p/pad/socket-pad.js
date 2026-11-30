import interrupteurs from './interrupteurs.js'

export default {
	ecouterSocketPad () {
		this.$socket.on('modifiernom', (nom, identifiant) => {
			this.modifierCaracteristique(identifiant, 'nom', nom)
			this.chargement = false
			if (identifiant === this.identifiant) {
				this.nom = nom
				this.notification = this.$t('nomModifie')
			}
		})
		this.$socket.on('modifiertitre', (titre, identifiant) => {
			this.pad.titre = titre
			document.title = titre + ' - DigiLang'
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('titrePadModifie')
			}
		})
		this.$socket.on('modifiercodeacces', (code, identifiant) => {
			this.chargement = false
			this.modificationCode = false
			if (this.admin) {
				this.pad.code = code
				if (this.identifiant === identifiant) {
					this.notification = this.$t('codeAccesModifie')
				}
			} else if (this.pad.acces === 'code') {
				this.$socket.emit('sortie', this.pad.id, this.identifiant)
				window.location.reload()
			}
		})
		this.$socket.on('modifieradmins', (admins, identifiant) => {
			const adminAvant = this.admin
			this.pad.admins = admins
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('listeAdminsModifiee')
			}
			if (adminAvant !== this.admin) {
				this.notification = this.admin ? this.$t('droitsAdminAjoutes') : this.$t('droitsAdminRetires')
				this.appliquerChangementDroitsAdmin()
			}
		})
		this.$socket.on('adminsrefuses', (admins) => {
			this.chargement = false
			this.message = this.$t('adminsNonAjoutes') + ' ' + admins.join(', ')
		})
		this.$socket.on('reinitialiservues', (identifiant) => {
			this.pad.vues = 0
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('vuesReinitialisees')
				this.$nextTick(() => {
					if (document.querySelector('#menu-options.ouvert')) {
						document.querySelector('#menu-options .fermer')?.focus()
					}
				})
			}
		})
		this.$socket.on('modifieracces', (acces, code) => {
			this.pad.acces = acces
			this.chargement = false
			this.rafraichirUrlFond()
			if (this.admin) {
				if (acces === 'code') {
					this.pad.code = code
					this.motsDePasseVisibles['champ-code-acces'] = true
				}
				this.notification = this.$t('accesPadModifie')
			} else if (acces !== 'public') {
				this.$socket.emit('sortie', this.pad.id, this.identifiant)
				if (acces === 'prive') {
					window.location.replace('/')
				} else {
					window.location.reload()
				}
			}
		})
		this.$socket.on('modifiercontributions', (contributions, contributionsPrecedentes, identifiant) => {
			this.pad.contributions = contributions
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('statutPadModifie')
			}
			if (!this.admin && contributionsPrecedentes === 'moderees') {
				this.notification = this.$t('rechargerPage')
			}
		})
		this.$socket.on('modifieraffichage', (affichage, colonnes, affichageColonnes, identifiant) => {
			if (colonnes) {
				this.pad.colonnes = colonnes
				this.pad.affichageColonnes = affichageColonnes
			}
			this.pad.affichage = affichage
			this.affichage = affichage
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.action = ''
				this.notification = this.$t('affichagePadModifie')
			}
		})
		this.$socket.on('modifierordre', (ordre, identifiant) => {
			const blocActif = document.querySelector('.bloc.actif')
			let blocId = ''
			if (blocActif) {
				blocId = blocActif.id
			}
			this.pad.ordre = ordre
			this.blocs.reverse()
			if (this.pad.affichage === 'colonnes') {
				this.definirColonnes(this.blocs)
			}
			this.$nextTick(() => {
				if (blocActif) {
					blocActif.classList.remove('actif')
					document.querySelector('#' + blocId).classList.add('actif')
					document.querySelector('#' + blocId)?.focus()
				}
			})
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreOrdreModifie')
			}
		})
		this.$socket.on('modifierlargeur', (largeur, identifiant) => {
			this.pad.largeur = largeur
			if (this.pad.affichage === 'mur') {
				this.pad.affichage = ''
				setTimeout(() => {
					this.pad.affichage = 'mur'
				}, 10)
			}
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreLargeurModifie')
			}
		})
		this.$socket.on('modifierfond', (fond, identifiant, fondUrl) => {
			this.pad.fond = fond
			this.pad.fondUrl = fondUrl
			this.chargerImages('#pad', () => {
				this.chargement = false
				if (this.admin && this.identifiant === identifiant) {
					this.notification = this.$t('arrierePlanModifie')
				}
			})
		})
		this.$socket.on('modifiercouleurfond', (fond, identifiant) => {
			this.pad.fond = fond
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('arrierePlanModifie')
			}
		})
		Object.entries(interrupteurs).forEach(([champ, parametre]) => {
			this.$socket.on(parametre.evenement, (statut, identifiant) => {
				this.pad[champ] = statut
				this.chargement = false
				if (this.admin && this.identifiant === identifiant) {
					this.notification = this.$t(parametre.notification)
				}
			})
		})
		this.$socket.on('modifierlisteutilisateurs', (statut) => {
			if (statut === 'desactivee' && this.menu === 'utilisateurs') {
				this.menu = ''
			}
		})
		this.$socket.on('modifiertransfertpropriete', (statut, identifiant) => {
			this.pad.transfertPropriete = statut
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreTransfertProprieteModifie')
			}
		})
		this.$socket.on('modifiervisibilitecommentaires', (visibilite, identifiant) => {
			this.pad.visibiliteCommentaires = visibilite
			if (visibilite === 'admin') {
				this.pad.accesCommentaires = 'admin'
			}
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreCommentairesModifie')
			}
		})
		this.$socket.on('modifieraccescommentaires', (acces, identifiant) => {
			this.pad.accesCommentaires = acces
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreCommentairesModifie')
			}
		})
		this.$socket.on('modifiervisibiliteevaluations', (visibilite, identifiant) => {
			this.pad.visibiliteEvaluations = visibilite
			if (visibilite === 'admin') {
				this.pad.accesEvaluations = 'admin'
			}
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreEvaluationModifie')
			}
		})
		this.$socket.on('modifieraccesevaluations', (acces, identifiant) => {
			this.pad.accesEvaluations = acces
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreEvaluationModifie')
			}
		})
		this.$socket.on('modifiertextereduit', (statut, lignes, identifiant) => {
			this.pad.texteReduit = statut
			this.pad.lignesTexteReduit = lignes
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreTexteReduitModifie')
			}
		})
		this.$socket.on('modifiervisionneuse', (visionneuse, identifiant) => {
			this.pad.visionneuse = visionneuse
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('visionneuseModifiee')
			}
		})
		this.$socket.on('viderpad', (colonnes, affichageColonnes) => {
			this.activite = []
			this.pad.vues = 0
			this.pad.notification = []
			this.pad.colonnes = colonnes
			this.pad.affichageColonnes = affichageColonnes
			if (this.pad.affichage === 'colonnes') {
				this.definirColonnes([])
			} else {
				this.blocs = []
			}
			this.commentaires = []
			this.evaluations = []
			this.listeEvaluations = []
			this.messagesChat = []
			this.messageChat = ''
			this.nouveauxMessagesChat = 0
			this.fermerModaleBloc()
			if (this.modaleDiaporama) this.fermerModaleDiaporama()
			this.fermerMenu()
			this.notification = this.$t('padVideAdmin')
		})
	}
}
