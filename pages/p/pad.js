import imagesLoaded from 'imagesloaded'
import DOMPurify from 'dompurify'
import ClipboardJS from 'clipboard'
import ChargementPage from '#root/components/chargement-page.vue'
import Chargement from '#root/components/chargement.vue'
import Message from '#root/components/message.vue'
import Notification from '#root/components/notification.vue'
import Capsule from '#root/components/capsule.vue'
import Emojis from '#root/components/emojis.vue'
import Enregistrement from '#root/components/enregistrement.vue'
import { VueDraggableNext } from 'vue-draggable-next'
import methodesColonnes from './pad/colonnes.js'
import methodesBlocs from './pad/blocs.js'
import methodesMedias from './pad/medias.js'
import methodesVisionneuse from './pad/visionneuse.js'
import methodesDiaporama from './pad/diaporama.js'
import methodesCommentairesEvaluations from './pad/commentaires-evaluations.js'
import methodesParametres from './pad/parametres.js'
import methodesAcces from './pad/acces.js'
import methodesInterface from './pad/interface.js'
import methodesUtilitaires from './pad/utilitaires.js'
import methodesSocketConnexion from './pad/socket-connexion.js'
import methodesSocketBlocs from './pad/socket-blocs.js'
import methodesSocketCommentaires from './pad/socket-commentaires.js'
import methodesSocketColonnes from './pad/socket-colonnes.js'
import methodesSocketChat from './pad/socket-chat.js'
import methodesSocketActivite from './pad/socket-activite.js'
import methodesSocketPad from './pad/socket-pad.js'

export default {
	name: 'DigipadPad',
	provide () {
		return {
			parent: this
		}
	},
	components: {
		ChargementPage,
		Chargement,
		Message,
		Notification,
		Capsule,
		Emojis,
		Enregistrement,
		draggable: VueDraggableNext
	},
	data () {
		return {
			chargementPage: true,
			chargement: false,
			message: '',
			messagesEnAttente: [],
			notification: '',
			annonce: '',
			annonceDiapositive: '',
			navigationDiapositive: false,
			chronoRecherche: null,
			annonceDeplacement: '',
			titreTronque: false,
			infobulleTitre: false,
			texteTitre: '',
			modale: '',
			titreModale: '',
			action: '',
			mode: '',
			affichage: '',
			colonnes: [],
			affichageColonnes: [],
			colonne: 0,
			titreModaleColonne: '',
			modeColonne: '',
			titreColonne: '',
			bloc: '',
			titre: '',
			texte: '',
			media: '',
			alt: '',
			lien: '',
			iframe: '',
			vignette: '',
			vignetteDefaut: '',
			source: '',
			type: '',
			progressionFichier: 0,
			progressionVignette: 0,
			progressionFond: 0,
			progressionEnregistrement: false,
			visibilite: false,
			visibiliteInitiale: '',
			chargementLien: false,
			chargementMedia: false,
			menu: '',
			menuColonne: null,
			menuCapsule: null,
			infoCapsule: null,
			textesDeplies: [],
			commentaires: [],
			commentaire: '',
			commentaireId: '',
			commentaireModifie: '',
			editeurCommentaire: '',
			editionCommentaire: false,
			blocId: '',
			focusId: '',
			emojis: '',
			evaluations: [],
			evaluation: 0,
			evaluationId: '',
			listeEvaluations: [],
			messagesChat: [],
			messageChat: '',
			nouveauxMessagesChat: 0,
			utilisateurs: [],
			utilisateur: '',
			nomUtilisateur: '',
			couleur: '#242f3d',
			etiquettes: [],
			couleurEtiquette: '#1c7ed6',
			limiteEtiquettes: 10,
			couleurs: ['#f76707', '#f59f00', '#74b816', '#37b24d', '#0ca678', '#1098ad', '#1c7ed6', '#4263eb', '#7048e8', '#ae3ec9', '#d6336c', '#f03e3e', '#495057'],
			panneaux: [],
			fonds: ['fond1.png', 'fond2.png', 'fond3.png', 'fond4.png', 'fond5.png', 'fond6.png', 'fond7.png', 'fond8.png', 'fond9.png', 'fond10.png', 'fond11.png'],
			modaleConfirmation: false,
			messageConfirmation: '',
			typeConfirmation: '',
			suppressionColonnes: false,
			modaleDiaporama: false,
			commentaireEnvoye: '',
			commentaireEnregistre: '',
			commentaireSupprime: '',
			donneesBloc: {},
			motDePasse: '',
			nouveauMotDePasse: '',
			defilement: false,
			depart: 0,
			distance: 0,
			resultats: {},
			page: 1,
			accesAutorise: false,
			codeAcces: '',
			motsDePasseVisibles: {},
			modificationCode: false,
			clipboardLien: null,
			clipboardCode: null,
			codeqr: null,
			recherche: false,
			requete: '',
			chargementVignette: false,
			admins: [],
			blob: '',
			transcodage: false,
			enregistrement: false,
			donneesUtilisateur: {},
			padDestination: '',
			colonneDestination: '',
			integration: false,
			derniersRenouvellements: {},
			delaiEntreRenouvellements: 10000,
			tentativesMaxRenouvellement: 3,
			delaiOubliRenouvellements: 900000,
			visionneusesEnCours: [],
			lienFichierVisionneuse: '',
			elementPrecedent: null,
			elementPrecedentCommentaires: null,
			hote: this.$pageContext.pageProps.hote,
			hoteTeleversement: this.$pageContext.pageProps.hoteTeleversement,
			userAgent: this.$pageContext.pageProps.userAgent,
			langues: this.$pageContext.pageProps.langues,
			nomsLangues: { fr: 'Français', es: 'Español', it: 'Italiano', eu: 'Euskaraz', de: 'Deutsch', en: 'English', hr: 'Hrvatski' },
			identifiant: this.$pageContext.pageProps.identifiant,
			nom: this.$pageContext.pageProps.nom,
			statut: this.$pageContext.pageProps.statut,
			langue: this.$pageContext.pageProps.langue,
			pads: this.$pageContext.pageProps.pads,
			pad: this.$pageContext.pageProps.pad,
			blocs: this.$pageContext.pageProps.blocs,
			activite: this.$pageContext.pageProps.activite,
			etherpad: import.meta.env.VITE_ETHERPAD,
			digilang: import.meta.env.VITE_DIGILANG_URL ? import.meta.env.VITE_DIGILANG_URL.replace(/\/+$/, '') : '',
			panneauActivites: false,
			chargementActivites: false,
			erreurActivites: '',
			activitesDigilang: [],
			rechercheActivite: '',
			pixabayApi: import.meta.env.VITE_PIXABAY_API_KEY,
			limite: import.meta.env.VITE_UPLOAD_LIMIT ? parseFloat(import.meta.env.VITE_UPLOAD_LIMIT) : 20,
			limiteColonnes: parseInt(import.meta.env.VITE_COLUMN_LIMIT, 10) || 50,
			limiteBlocs: parseInt(import.meta.env.VITE_CAPSULE_LIMIT, 10) || 500,
			fichiersAutorises: import.meta.env.VITE_UPLOAD_FILE_TYPES,
			stockage: import.meta.env.VITE_STORAGE,
			lienPublicS3: import.meta.env.VITE_S3_PUBLIC_LINK,
			visionneuseDocx: import.meta.env.VITE_DOCX_VIEWER,
			visionneuseDocxAlt: import.meta.env.VITE_DOCX_VIEWER_ALT
		}
	},
	computed: {
		activitesFiltrees () {
			const recherche = this.rechercheActivite.trim().toLowerCase()
			if (recherche === '') return this.activitesDigilang
			return this.activitesDigilang.filter((activite) => (activite.title + ' ' + activite.tool).toLowerCase().includes(recherche))
		},
		admin () {
			return ((this.statut === 'utilisateur' && ((this.pad.hasOwnProperty('identifiant') && this.pad.identifiant === this.identifiant) || (this.pad.hasOwnProperty('admins') && this.pad.admins.includes(this.identifiant)))) || (this.statut === 'auteur' && this.pad.hasOwnProperty('identifiant') && this.pad.identifiant === this.identifiant && this.pad.hasOwnProperty('id') && this.pads.includes(parseInt(this.pad.id, 10))))
		},
		mobile () {
			if (((this.userAgent.match(/iPhone/i) || this.userAgent.match(/iPad/i) || this.userAgent.match(/iPod/i)) && this.userAgent.match(/Mobile/i)) || this.userAgent.match(/Android/i)) {
				return true
			} else {
				return false
			}
		},
		viaDigidrive () {
			return this.statut === 'auteur' && parseInt(this.pad.digidrive, 10) === 1
		},
		limiteColonnesAtteinte () {
			return Array.isArray(this.pad.colonnes) && this.pad.colonnes.length >= this.limiteColonnes
		},
		limiteBlocsAtteinte () {
			return Array.isArray(this.blocs) && this.blocs.length >= this.limiteBlocs
		},
		tabIndex () {
			return this.modale === '' && this.message === '' && !this.modaleConfirmation && !this.modaleDiaporama && !this.transcodage && !this.progressionEnregistrement && this.panneaux.length === 0 ? 0 : -1
		},
		tabIndexModale () {
			return this.message === '' && !this.modaleConfirmation && !this.transcodage && !this.progressionEnregistrement ? 0 : -1
		},
		disabled () {
			return this.modale === '' && this.message === '' && !this.modaleConfirmation && !this.modaleDiaporama && !this.transcodage && !this.progressionEnregistrement && this.panneaux.length === 0 ? false : true
		},
		disabledAlt () {
			return this.modale === '' && this.message === '' && !this.modaleConfirmation && !this.modaleDiaporama && !this.transcodage && !this.progressionEnregistrement ? false : true
		},
		panneauOuvert () {
			return this.panneaux.length > 0
		},
		menuInerte () {
			return this.modale !== '' || this.message !== '' || this.modaleConfirmation || this.transcodage || this.progressionEnregistrement
		},
		disabledModale () {
			return this.message === '' && !this.modaleConfirmation && !this.transcodage && !this.progressionEnregistrement ? false : true
		},
		disabledModaleDiaporama () {
			return this.modale === '' && this.message === '' && this.menu === '' && !this.transcodage && !this.progressionEnregistrement ? false : true
		},
		disabledConfirmation () {
			return this.message === '' ? false : true
		},
		commentairesVisibles () {
			return !this.pad.visibiliteCommentaires || this.pad.visibiliteCommentaires === 'tous' || this.admin
		},
		evaluationsVisibles () {
			return !this.pad.visibiliteEvaluations || this.pad.visibiliteEvaluations === 'tous' || this.admin
		},
		commentairesAutorises () {
			return !this.pad.accesCommentaires || this.pad.accesCommentaires === 'tous' || this.admin
		},
		evaluationsAutorisees () {
			return !this.pad.accesEvaluations || this.pad.accesEvaluations === 'tous' || this.admin
		},
		donneesBlocsRecues () {
			const bloc = this.blocs.find((item) => item.bloc === this.blocId)
			return !bloc || bloc.hasOwnProperty('texte')
		},
		blocsRecherche () {
			let resultats = []
			let blocs
			switch (this.requete) {
			case '!eval+':
				blocs = this.blocs.slice().sort((a, b) => {
					return this.definirEvaluationCapsule(b.evaluations) - this.definirEvaluationCapsule(a.evaluations)
				})
				break
			case '!eval-':
				blocs = this.blocs.slice().sort((a, b) => {
					return this.definirEvaluationCapsule(a.evaluations) - this.definirEvaluationCapsule(b.evaluations)
				})
				break
			case '!mod':
				blocs = this.blocs.filter((element) => {
					return element.visibilite === 'masquee'
				})
				break
			case '!priv':
				blocs = this.blocs.filter((element) => {
					return element.visibilite === 'privee'
				})
				break
			case '!modcom':
				blocs = this.blocs.filter((element) => {
					return element.commentairesEnAttente > 0
				})
				break
			case '!comm+':
				blocs = this.blocs.slice().sort((a, b) => {
					return b.commentaires - a.commentaires
				})
				break
			case '!comm-':
				blocs = this.blocs.slice().sort((a, b) => {
					return a.commentaires - b.commentaires
				})
				break
			default:
				blocs = this.blocs.filter((element) => {
					const requete = this.requete.toLowerCase()
					return (element.titre || '').toLowerCase().includes(requete) || (element.texte || '').toLowerCase().includes(requete) || (element.media || '').toLowerCase().includes(requete) || (element.iframe || '').toLowerCase().includes(requete) || (element.source || '').toLowerCase().includes(requete) || this.verifierEtiquettesRecherche(element, requete)
				})
			}
			if (this.pad.affichage === 'colonnes') {
				if (this.pad.colonnes && this.pad.colonnes.length > 0) {
					this.pad.colonnes.forEach(() => {
						resultats.push([])
					})
					blocs.forEach((bloc) => {
						if (bloc.colonne !== undefined && bloc.colonne >= 0 && bloc.colonne < resultats.length) {
							resultats[bloc.colonne].push(bloc)
						} else {
							resultats[0].push({ ...bloc, colonne: 0 })
						}
					})
				} else {
					resultats.push([])
					blocs.forEach((bloc) => {
						resultats[0].push({ ...bloc, colonne: 0 })
					})
				}
			} else {
				resultats = blocs
			}
			return resultats
		},
		visionneuse () {
			if (this.visionneuseDocx && this.visionneuseDocx !== '' && this.visionneuseDocx !== null && this.visionneuseDocxAlt && this.visionneuseDocxAlt !== '' && this.visionneuseDocxAlt !== null) {
				if (this.pad.visionneuse && this.pad.visionneuse === 'viewer-alt') {
					return this.visionneuseDocxAlt
				} else {
					return this.visionneuseDocx
				}
			} else if (this.visionneuseDocx && this.visionneuseDocx !== '' && this.visionneuseDocx !== null) {
				return this.visionneuseDocx
			} else {
				return ''
			}
		}
	},
	watch: {
		'pad.titre' () {
			this.$nextTick(() => this.initialiserTitre())
		},
		emojis (type) {
			document.querySelectorAll('[data-action="emojis"]').forEach((bouton) => {
				bouton.setAttribute('aria-expanded', (type !== '' && bouton.closest('#' + type) !== null) ? 'true' : 'false')
			})
		},
		requete () {
			clearTimeout(this.chronoRecherche)
			this.chronoRecherche = setTimeout(() => {
				if (this.recherche && this.requete !== '') {
					this.annoncer(this.$t('resultatsRecherche', { nombre: this.definirNombreResultatsRecherche() }))
				}
			}, 750)
		},
		affichage (affichage) {
			if (affichage === 'colonnes') {
				this.definirColonnes(this.blocs)
				if (!this.mobile) {
					this.$nextTick(() => {
						this.activerDefilementHorizontal()
					})
				}
			} else if (affichage !== 'colonnes' && !this.mobile) {
				this.desactiverDefilementHorizontal()
			}
		},
		blocs: {
			handler () {
				this.$nextTick(() => {
					this.chargement = false
					let auteur = false
					if (this.utilisateur === this.identifiant) {
						auteur = true
					}
					const blocActif = document.querySelector('.bloc.actif')
					if (blocActif && this.action !== 'modifier' && this.bloc !== '' && auteur === true) {
						blocActif.classList.remove('actif')
					}
					if ((this.action === 'ajouter' || this.action === 'dupliquer') && auteur === true && this.bloc !== '') {
						this.notification = this.action === 'dupliquer' ? this.$t('capsuleDupliquee') : this.$t('capsuleAjoutee')
						document.querySelector('#' + this.bloc)?.classList.add('actif')
						const bloc = this.bloc
						this.$nextTick(() => {
							document.querySelector('#' + bloc)?.focus()
						})
					} else if (this.action === 'modifier' && auteur === true) {
						this.notification = this.$t('capsuleModifiee')
					} else if (this.action === 'supprimer' && auteur === true) {
						this.notification = this.$t('capsuleSupprimee')
					}
					this.utilisateur = ''
					if (this.action !== 'organiser' && auteur === true) {
						this.fermerModaleBloc()
					}
				})
			},
			deep: true
		},
		messagesChat () {
			this.$nextTick(() => {
				document.querySelector('#messages')?.scrollIntoView({ behavior: 'smooth', block: 'end' })
			})
		},
		page (page) {
			this.rechercherImage(page)
		},
		recherche (valeur) {
			if (valeur) {
				this.$nextTick(() => {
					document.querySelector('#champ-recherche input')?.focus()
				})
			} else {
				this.requete = ''
				this.$nextTick(() => this.initialiserTitre())
			}
		},
		'pad.accesCommentaires' (acces) {
			if ((this.modale === 'commentaires' || this.modaleDiaporama) && (!acces || acces === 'tous' || this.admin)) {
				this.$nextTick(() => {
					if (this.editeurCommentaire !== '' && !document.body.contains(this.editeurCommentaire.content)) {
						this.editeurCommentaire = ''
					}
					this.genererEditeur()
				})
			}
		},
		'pad.visibiliteCommentaires' (visibilite) {
			if (visibilite === 'admin' && !this.admin && this.modale === 'commentaires') {
				this.fermerModaleCommentaires()
			}
		}
	},
	async created () {
		const params = this.$pageContext.pageProps.params
		if (params.dgt && params.dgt !== '') {
			const requete = new URLSearchParams(window.location.search)
			requete.delete('dgt')
			window.history.replaceState({}, document.title, window.location.pathname + (requete.toString() === '' ? '' : '?' + requete))
		}
		const langueNav = navigator.language.substring(0, 2)
		const langueParam = params.lang
		if (langueParam && langueParam !== '' && this.langues.includes(langueParam)) {
			this.langue = langueParam
			localStorage.setItem('digipad_lang', langueParam)
		} else if (!langueParam && langueNav !== '' && this.langues.includes(langueNav)) {
			this.langue = langueNav
		}
		if (localStorage.getItem('digipad_lang')) {
			this.langue = localStorage.getItem('digipad_lang')
		}
		this.$i18n.locale = this.langue
		if (this.langue !== this.$pageContext.pageProps.langue) {
			this.$socket.emit('modifierlangue', this.langue)
		}

		if (this.pad.affichage === 'colonnes') {
			this.definirColonnes(this.blocs)
		}

		this.ecouterSocket()

		if (this.pad.acces === 'public' || (this.pad.acces === 'prive' && this.admin)) {
			this.accesAutorise = true
			this.$socket.emit('connexion', { pad: this.pad.id, identifiant: this.identifiant, nom: this.nom })
		} else if (this.pad.acces === 'code' && !this.admin) {
			const code = params.code
			if (code && code !== '') {
				this.$socket.emit('verifieracces', this.pad.id, this.identifiant, code)
			} else {
				this.$socket.emit('verifieracces', this.pad.id, this.identifiant, '')
			}
		} else if (this.pad.acces === 'code' && this.admin) {
			this.accesAutorise = true
			this.$socket.emit('connexion', { pad: this.pad.id, identifiant: this.identifiant, nom: this.nom })
		} else if (this.statut === 'utilisateur') {
			window.location.href = '/u/' + this.identifiant
		} else {
			window.location.replace('/')
		}

		if (typeof this.fichiersAutorises !== 'string' || !this.fichiersAutorises.split(',').some((extension) => /^\.?[a-z0-9]+$/i.test(extension.trim()))) {
			this.fichiersAutorises = '.jpg,.jpeg,.png,.gif,.mp4,.m4v,.mp3,.m4a,.ogg,.wav,.pdf,.ppt,.pptx,.odp,.doc,.docx,.odt,.ods,.odg,.xls,.xlsx'
		}
		if (this.limite === null || this.limite === undefined || isNaN(this.limite)) {
			this.limite = 20
		}

		const observer = new PerformanceObserver(async (liste) => {
			for (const entree of liste.getEntries()) {
				if (entree.type === 'back_forward') {
					await this.actualiserDonneesPad()
				}
			}
		})
		observer.observe({ type: 'navigation', buffered: true })
	},
	mounted () {
		this.$nextTick(() => this.initialiserTitre())
		document.getElementsByTagName('html')[0].setAttribute('lang', this.langue)

		this.chargerImages('#pad', () => {
			try {
				this.chargementPage = false
				this.afficherBlocURL()
			} catch {}
		})

		if (Object.keys(this.pad).length > 0) {
			document.addEventListener('mousedown', this.surlignerBloc, false)
			window.addEventListener('beforeunload', this.quitterPage, false)
			window.addEventListener('resize', this.redimensionner, false)
			window.addEventListener('message', this.ecouterMessage, false)

			if (!this.mobile && this.pad.affichage === 'colonnes') {
				this.activerDefilementHorizontal()
			}

			const lien = this.hote + '/p/' + this.pad.id + '/' + this.pad.token
			this.clipboardLien = new ClipboardJS('#copier-lien .lien', {
				text: () => {
					return lien
				}
			})
			this.clipboardLien.on('success', () => {
				document.querySelector('#copier-lien .lien')?.focus()
				this.notification = this.$t('lienCopie')
			})
			const iframe = '<iframe src="' + this.hote + '/p/' + this.pad.id + '/' + this.pad.token + '" frameborder="0" width="100%" height="500"></iframe>'
			this.clipboardCode = new ClipboardJS('#copier-code button', {
				text: () => {
					return iframe
				}
			})
			this.clipboardCode.on('success', () => {
				document.querySelector('#copier-code button')?.focus()
				this.notification = this.$t('codeCopie')
			})

			this.blocs.forEach((bloc) => {
				bloc.texte = this.formaterHTML(bloc.texte)
				if (bloc.hasOwnProperty('iframe')) {
					bloc.iframe = DOMPurify.sanitize(bloc.iframe, { ADD_TAGS: ['iframe'], ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder'] })
				}
			})

			if (!this.mobile) {
				document.querySelector('#pad').addEventListener('mousedown', this.gererMousedown, false)
				document.querySelector('#pad').addEventListener('mouseup', this.gererMouseup, false)
			}

			document.querySelector('#pad').addEventListener('dragover', this.gererDrag, false)
			document.querySelector('#pad').addEventListener('dragenter', this.gererDrag, false)
			document.querySelector('#pad').addEventListener('drop', this.gererDrop, false)
			document.addEventListener('click', this.gererClic, false)
			document.addEventListener('keydown', this.gererClavier, false)
			document.addEventListener('scroll', this.gererDefilement, true)
			window.addEventListener('paste', this.gererColler, false)

			if (window !== window.parent) {
				this.integration = true
			}
		}

	},
	beforeUnmount () {
		this.observateurTitre?.disconnect()
		if (this.fermerInfobulleTitre) {
			document.removeEventListener('click', this.fermerInfobulleTitre, false)
			document.removeEventListener('keydown', this.fermerInfobulleTitre, false)
		}
		this.desactiverDefilementHorizontal()
		this.$socket.off()
		this.$socket.io.off('reconnect')
		clearTimeout(this.chronoRecherche)
		this.panneaux.forEach((panneau) => {
			panneau.close()
		})
		this.panneaux = []
		this.clipboardLien?.destroy()
		this.clipboardCode?.destroy()
		this.codeqr?.clear()
		document.removeEventListener('mousedown', this.surlignerBloc, false)
		window.removeEventListener('beforeunload', this.quitterPage, false)
		window.removeEventListener('resize', this.redimensionner, false)
		window.removeEventListener('message', this.ecouterMessage, false)
		document.querySelector('#pad').removeEventListener('mousedown', this.gererMousedown, false)
		document.querySelector('#pad').removeEventListener('mouseup', this.gererMouseup, false)
		document.querySelector('#pad').removeEventListener('dragover', this.gererDrag, false)
		document.querySelector('#pad').removeEventListener('dragenter', this.gererDrag, false)
		document.querySelector('#pad').removeEventListener('drop', this.gererDrop, false)
		document.removeEventListener('click', this.gererClic, false)
		document.removeEventListener('keydown', this.gererClavier, false)
		document.removeEventListener('scroll', this.gererDefilement, true)
		window.removeEventListener('paste', this.gererColler, false)
	},
	methods: {
		...methodesColonnes,
		...methodesBlocs,
		...methodesMedias,
		...methodesVisionneuse,
		...methodesDiaporama,
		...methodesCommentairesEvaluations,
		...methodesParametres,
		...methodesAcces,
		...methodesInterface,
		...methodesUtilitaires,
		...methodesSocketConnexion,
		...methodesSocketBlocs,
		...methodesSocketCommentaires,
		...methodesSocketColonnes,
		...methodesSocketChat,
		...methodesSocketActivite,
		...methodesSocketPad,
		chargerImages (selecteur, callback, delai = 5000) {
			let termine = false
			const executer = () => {
				if (termine) return
				termine = true
				callback()
			}
			imagesLoaded(selecteur, { background: true }, executer)
			setTimeout(executer, delai)
		},
		allerAccueil () {
			if (this.statut === 'invite' || this.statut === 'auteur') {
				this.quitterPage()
				window.location.href = '/'
			}
		},
		allerCompte () {
			this.quitterPage()
			window.location.href = '/u/' + this.identifiant
		},
		ecouterMessage (event) {
			if (this.source === 'digiview') {
				this.vignette = event.data
				this.vignetteDefaut = event.data
			}
		},
		activerInput (id) {
			document.querySelector('#' + id)?.click()
		},
		initialiserTitre () {
			const titre = document.querySelector('#titre')
			if (titre && typeof ResizeObserver !== 'undefined' && titre !== this.elementTitre) {
				this.observateurTitre?.disconnect()
				this.observateurTitre = new ResizeObserver(() => this.verifierTitre())
				this.observateurTitre.observe(titre)
				this.elementTitre = titre
			}
			if (!this.fermerInfobulleTitre) {
				this.fermerInfobulleTitre = (event) => {
					if (!this.infobulleTitre) return
					if (event.type === 'keydown' ? event.key === 'Escape' : !event.target.closest('#titre, #infobulle-titre')) {
						this.infobulleTitre = false
					}
				}
				document.addEventListener('click', this.fermerInfobulleTitre, false)
				document.addEventListener('keydown', this.fermerInfobulleTitre, false)
			}
			this.verifierTitre()
		},
		verifierTitre () {
			const titre = document.querySelector('#titre')
			this.texteTitre = titre ? titre.textContent.trim() : ''
			this.titreTronque = titre ? titre.scrollWidth > titre.clientWidth + 1 : false
			if (!this.titreTronque) {
				this.infobulleTitre = false
			}
		},
		basculerInfobulleTitre () {
			this.infobulleTitre = this.titreTronque ? !this.infobulleTitre : false
		},
		gererRecherche () {
			if (this.action !== 'organiser') {
				this.recherche = !this.recherche
				if (this.recherche) {
					this.$nextTick(() => {
						document.querySelector('#champ-requete')?.focus()
					})
				}
			}
		},
		fermerRecherche () {
			this.recherche = false
			this.$nextTick(() => {
				document.querySelector('#recherche')?.focus()
			})
		},
		definirNombreResultatsRecherche () {
			if (this.pad.affichage !== 'colonnes') {
				return this.blocsRecherche.length
			}
			return this.blocsRecherche.reduce((total, colonne, indexCol) => {
				if (this.admin || !this.pad.hasOwnProperty('affichageColonnes') || this.pad.affichageColonnes[indexCol]) {
					return total + colonne.length
				}
				return total
			}, 0)
		},
		definirFond (fond) {
			if (fond.substring(0, 1) === '#') {
				return { backgroundColor: fond }
			} else if (fond.includes('/img/')) {
				return { backgroundImage: 'url(' + fond + ')' }
			} else if (this.pad.fondUrl) {
				return { backgroundImage: 'url(' + this.pad.fondUrl + ')' }
			} else if (Object.hasOwn(this.pad, 'fondUrl')) {
				return {}
			} else {
				return { backgroundImage: 'url(' + this.definirCheminFichiers() + '/' + this.pad.id + '/' + fond + ')' }
			}
		},
		definirUtilisateurs (donnees) {
			let utilisateurs = []
			const autresUtilisateurs = []
			donnees.forEach((utilisateur) => {
				if (utilisateur.identifiant === this.identifiant && utilisateurs.length === 0) {
					utilisateurs.push(utilisateur)
				} else if (utilisateur.identifiant !== this.identifiant) {
					autresUtilisateurs.push(utilisateur)
				}
			})
			utilisateurs = utilisateurs.concat(autresUtilisateurs)
			this.utilisateurs = utilisateurs
		},
		definirNom (donnees) {
			const identifiant = donnees.identifiant || ''
			if ((!donnees.hasOwnProperty('nom') || donnees.nom === '') && /^u[0-9a-f]{8,13}$/.test(identifiant)) {
				return identifiant.slice(0, 8).toUpperCase()
			} else if (!donnees.hasOwnProperty('nom') || donnees.nom === '') {
				return identifiant.toUpperCase()
			} else {
				return donnees.nom
			}
		},
		quitterPage () {
			this.$socket.emit('sortie', this.pad.id, this.identifiant)
		},
		ecouterSocket () {
			this.ecouterSocketConnexion()
			this.ecouterSocketBlocs()
			this.ecouterSocketCommentaires()
			this.ecouterSocketColonnes()
			this.ecouterSocketChat()
			this.ecouterSocketActivite()
			this.ecouterSocketPad()
		}
	}
}
