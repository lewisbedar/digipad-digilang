import axios from 'axios'
import stripTags from 'voca/strip_tags'
import DOMPurify from 'dompurify'

export default {
	gererMenuCapsule (bloc) {
		this.menuColonne = null
		const menuFerme = (this.menuCapsule !== bloc)
		this.fermerMenuCapsule()
		if (!menuFerme) return
		this.definirElementPrecedentCapsule(bloc)
		this.menuCapsule = bloc
		this.$nextTick(() => {
			this.positionnerMenuCapsule(bloc)
			document.querySelector('#menu-capsule-' + bloc)?.querySelector('[role="menuitem"]')?.focus({ preventScroll: true })
		})
	},
	positionnerMenuCapsule (bloc) {
		const conteneur = document.querySelector('[data-menu-capsule="' + bloc + '"]')
		const menu = document.querySelector('#menu-capsule-' + bloc)
		if (!conteneur || !menu) return
		const bouton = conteneur.querySelector('.bouton-menu')
		if (!bouton) return
		const positionBouton = bouton.getBoundingClientRect()
		const marge = this.convertirRem(0.5)
		const largeur = menu.offsetWidth
		const hauteur = menu.offsetHeight
		const pad = document.querySelector('#pad')
		const zone = pad ? pad.getBoundingClientRect() : { top: 0, bottom: window.innerHeight, left: 0, right: window.innerWidth }
		const limiteHaut = Math.max(marge, zone.top + marge)
		const limiteBas = Math.min(window.innerHeight, zone.bottom) - marge
		const limiteGauche = Math.max(marge, zone.left + marge)
		const limiteDroite = Math.min(window.innerWidth, zone.right) - marge
		let gauche = positionBouton.right - largeur
		if (gauche + largeur > limiteDroite) {
			gauche = limiteDroite - largeur
		}
		if (gauche < limiteGauche) {
			gauche = limiteGauche
		}
		const placeAuDessus = positionBouton.top - limiteHaut
		const placeEnDessous = limiteBas - positionBouton.bottom
		let haut
		if (hauteur <= placeAuDessus) {
			haut = positionBouton.top - hauteur
		} else if (hauteur <= placeEnDessous) {
			haut = positionBouton.bottom
		} else if (placeAuDessus >= placeEnDessous) {
			haut = limiteHaut
		} else {
			haut = limiteBas - hauteur
		}
		menu.style.left = gauche + 'px'
		menu.style.top = Math.max(limiteHaut, Math.min(haut, limiteBas - hauteur)) + 'px'
	},
	fermerMenuCapsule () {
		if (this.menuCapsule === null) return
		const bloc = this.menuCapsule
		const menu = document.querySelector('#menu-capsule-' + bloc)
		const focusMenu = (menu !== null && menu.contains(document.activeElement))
		this.menuCapsule = null
		this.elementPrecedent = null
		if (focusMenu) {
			const bouton = this.definirBoutonMenuCapsule(bloc)
			this.$nextTick(() => {
				bouton?.focus({ preventScroll: true })
			})
		}
	},
	definirBoutonMenuCapsule (bloc) {
		const conteneur = document.querySelector('[data-menu-capsule="' + bloc + '"]')
		return (conteneur ? (conteneur.querySelector('.bouton-menu') || document.body) : document.body)
	},
	definirElementPrecedentCapsule (bloc) {
		this.elementPrecedent = this.definirBoutonMenuCapsule(bloc)
	},
	ouvrirModaleBloc (mode, item, colonne) {
		if (mode === 'creation' && this.limiteBlocsAtteinte) {
			this.message = this.$t('limiteCapsules', { limite: this.limiteBlocs })
			return
		}
		this.mode = mode
		this.lienFichierVisionneuse = ''
		if (mode === 'creation') {
			this.titreModale = this.$t('ajouterCapsule')
		} else {
			this.$socket.emit('verifiermodifierbloc', this.pad.id, item.bloc, this.identifiant)
			this.titreModale = this.$t('modifierCapsule')
			this.donneesBloc = item
			this.bloc = item.bloc
			this.titre = item.titre
			this.texte = item.texte
			this.media = item.media
			this.alt = item.hasOwnProperty('alt') && typeof item.alt === 'string' ? item.alt : ''
			this.iframe = item.iframe
			this.type = item.type
			this.source = item.source
			this.rafraichirMedia(item)
			this.preparerVisionneuse(item)
			if (!item.hasOwnProperty('texte')) {
				this.recupererBloc(item.bloc)
			}
			if (item.hasOwnProperty('couleur')) {
				this.couleur = item.couleur
			}
			this.etiquettes = Array.isArray(item.etiquettes) ? JSON.parse(JSON.stringify(item.etiquettes)) : []
			if (item.hasOwnProperty('vignette') && item.vignette !== '' && typeof item.vignette === 'string') {
				this.vignette = item.vignette
				this.vignetteDefaut = this.vignette
			} else if (item.type !== 'image' && (!item.hasOwnProperty('vignette') || item.vignette === '' || typeof item.vignette !== 'string')) {
				this.vignette = this.definirVignette(item)
				this.vignetteDefaut = this.vignette
			}
			if (item.hasOwnProperty('visibilite') && item.visibilite === 'privee') {
				this.visibilite = true
			} else {
				this.visibilite = false
			}
			if (mode === 'edition' && item.hasOwnProperty('visibilite') && item.visibilite === 'privee') {
				this.visibiliteInitiale = 'privee'
			}
			if (item.iframe !== '') {
				this.lien = item.media
			}
		}
		if (this.pad.affichage === 'colonnes') {
			this.colonne = colonne
		}
		this.menu = ''
		if (this.menuCapsule !== null) {
			this.definirElementPrecedentCapsule(this.menuCapsule)
			this.menuCapsule = null
		} else {
			this.elementPrecedent = (document.activeElement || document.body)
		}
		this.modale = 'bloc'
		this.$nextTick(() => {
			if (mode === 'creation') {
				document.querySelector('#champ-titre')?.focus()
			} else {
				document.querySelector('#bloc .fermer')?.focus()
			}
			const editeur = pell.init({
				element: document.querySelector('#texte'),
				onChange: (html) => {
					this.texte = html
				},
				actions: [
					{ name: 'gras', shortcut: 'b', title: this.$t('gras'), icon: '<i class="material-icons" aria-hidden="true">format_bold</i>', result: () => pell.exec('bold'), state: () => document.queryCommandState('bold') },
					{ name: 'italique', shortcut: 'i', title: this.$t('italique'), icon: '<i class="material-icons" aria-hidden="true">format_italic</i>', result: () => pell.exec('italic'), state: () => document.queryCommandState('italic') },
					{ name: 'souligne', shortcut: 'u', title: this.$t('souligne'), icon: '<i class="material-icons" aria-hidden="true">format_underlined</i>', result: () => pell.exec('underline'), state: () => document.queryCommandState('underline') },
					{ name: 'barre', shortcut: 'shift+x', title: this.$t('barre'), icon: '<i class="material-icons" aria-hidden="true">format_strikethrough</i>', result: () => pell.exec('strikethrough'), state: () => document.queryCommandState('strikethrough') },
					{ name: 'exposant', title: this.$t('exposant'), icon: '<i class="material-icons" aria-hidden="true">superscript</i>', result: () => pell.exec('superscript'), state: () => document.queryCommandState('superscript') },
					{ name: 'couleur', title: this.$t('couleurTexte'), icon: '<i class="material-icons couleur-texte" aria-hidden="true">format_color_text</i>', result: () => {
						let i = 0
						let couleurActuelle = ''
						let element = window.getSelection()?.focusNode?.parentNode ?? null
						while (i < 6 && couleurActuelle === '' && element !== null) {
							if (element.tagName === 'FONT' && element.color) {
								couleurActuelle = element.color
							} else {
								element = element.parentNode
							}
							i++
						}
						const champ = document.querySelector('#couleur-texte')
						if (champ === null) {
							return
						}
						champ.value = couleurActuelle !== '' ? couleurActuelle : '#1f2937'
						this.ouvrirSelecteurCouleur(champ)
					} },
					{ name: 'liste-ordonnee', shortcut: 'shift+7', title: this.$t('listeOrdonnee'), icon: '<i class="material-icons" aria-hidden="true">format_list_numbered</i>', result: () => pell.exec('insertOrderedList'), state: () => document.queryCommandState('insertOrderedList') },
					{ name: 'liste', shortcut: 'shift+8', title: this.$t('liste'), icon: '<i class="material-icons" aria-hidden="true">format_list_bulleted</i>', result: () => pell.exec('insertUnorderedList'), state: () => document.queryCommandState('insertUnorderedList') },
					{ name: 'lien', shortcut: 'k', title: this.$t('lien'), icon: '<i class="material-icons" aria-hidden="true">link</i>', result: () => {
						let i = 0
						let lienActuel = ''
						let element = window.getSelection()?.focusNode?.parentNode ?? null
						while (i < 6 && lienActuel === '' && element !== null) {
							if (element.href) {
								lienActuel = element.href
							} else {
								element = element.parentNode
							}
							i++
						}
						if (lienActuel !== '') {
							const range = document.createRange()
							range.selectNodeContents(element)
							const selection = window.getSelection()
							selection.removeAllRanges()
							selection.addRange(range)
						}
						const url = window.prompt(this.$t('adresseLien'), lienActuel)
						if (url && url !== '') {
							pell.exec('createLink', url)
						} else if (url === '') {
							pell.exec('unlink')
						}
					} },
					{ name: 'supprimer-formatage', title: this.$t('supprimerFormatage'), icon: '<i class="material-icons" aria-hidden="true">format_clear</i>', result: () => {
						pell.exec('removeFormat')
					} }
				],
				classes: { actionbar: 'boutons-editeur', button: 'bouton-editeur', content: 'contenu-editeur', selected: 'bouton-actif' },
				label: this.$t('texte'),
				actionbarLabel: this.$t('miseEnForme'),
				keyLabels: { ctrl: this.$t('toucheCtrl'), shift: this.$t('toucheMaj') }
			})
			editeur.content.innerHTML = this.formaterHTML(this.texte)
			editeur.content.onpaste = (event) => {
				event.preventDefault()
				event.stopPropagation()
				let html = event.clipboardData.getData('text/html')
				if (html !== '') {
					html = stripTags(html, ['b', 'i', 'u', 'strike', 'a', 'br', 'div', 'font', 'ul', 'ol', 'li'])
					html = html.replace(/style=".*?"/mg, '')
					html = html.replace(/class=".*?"/mg, '')
					html = this.formaterHTML(html)
					pell.exec('insertHTML', html)
				} else {
					pell.exec('insertText', event.clipboardData.getData('text/plain'))
				}
			}
			this.initialiserChampCouleur(editeur, 'couleur-texte')
		})
	},
	modifierVisibiliteCapsule () {
		this.visibilite = !this.visibilite
	},
	ajouterBloc () {
		const randomHex = crypto.getRandomValues(new Uint8Array(8)).reduce((hex, byte) => hex + byte.toString(16).padStart(2, '0'), '')
		this.bloc = 'bloc-id-' + Date.now() + randomHex
		if (((this.titre !== '' || this.texte !== '' || this.media !== '') && !this.enregistrement) && this.type !== 'enregistrement') {
			this.chargement = true
			const iframe = DOMPurify.sanitize(this.iframe, { ADD_TAGS: ['iframe'], ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder'] })
			this.$socket.emit('ajouterbloc', this.bloc, this.pad.id, this.pad.token, this.titre, this.formaterHTML(this.texte), this.media, iframe, this.type, this.source, this.vignette, this.couleur, this.colonne, this.visibilite, this.identifiant, this.nom, this.alt, this.etiquettes)
			this.modale = ''
		} else if (((this.titre !== '' || this.texte !== '' || this.media !== '') && !this.enregistrement) && this.type === 'enregistrement') {
			this.ajouterAudio()
		}
	},
	modifierBloc () {
		if (this.texte === undefined) {
			this.recupererBloc(this.bloc)
			return
		}
		if (((this.titre !== '' || this.texte !== '' || this.media !== '') && !this.enregistrement) && this.type !== 'enregistrement') {
			this.chargement = true
			const iframe = DOMPurify.sanitize(this.iframe, { ADD_TAGS: ['iframe'], ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder'] })
			this.$socket.emit('modifierbloc', this.bloc, this.pad.id, this.pad.token, this.titre, this.formaterHTML(this.texte), this.media, iframe, this.type, this.source, this.vignette, this.couleur, this.visibilite, this.identifiant, this.nom, this.alt, this.etiquettes)
			this.modale = ''
		} else if (((this.titre !== '' || this.texte !== '' || this.media !== '') && !this.enregistrement) && this.type === 'enregistrement') {
			this.ajouterAudio()
		}
	},
	dupliquerBloc (bloc) {
		const bouton = this.definirBoutonMenuCapsule(bloc)
		this.elementPrecedent = null
		this.menuCapsule = null
		if (this.limiteBlocsAtteinte) {
			this.message = this.$t('limiteCapsules', { limite: this.limiteBlocs })
			return
		}
		this.chargement = true
		this.$nextTick(() => {
			bouton.focus({ preventScroll: true })
		})
		const randomHex = crypto.getRandomValues(new Uint8Array(8)).reduce((hex, octet) => hex + octet.toString(16).padStart(2, '0'), '')
		const id = 'bloc-id-' + Date.now() + randomHex
		this.$socket.emit('dupliquerbloc', id, this.pad.id, this.pad.token, bloc, this.identifiant, this.nom)
	},
	autoriserBloc (donneesBloc, moderation) {
		this.chargement = true
		let indexBloc = -1
		let indexBlocColonne = -1
		this.blocs.forEach((item, index) => {
			if (item.bloc === donneesBloc.bloc) {
				indexBloc = index
			}
		})
		if (this.pad.affichage === 'colonnes') {
			this.colonnes.forEach((colonne) => {
				colonne.forEach((item, index) => {
					if (item.bloc === donneesBloc.bloc) {
						indexBlocColonne = index
					}
				})
			})
		}
		this.$socket.emit('autoriserbloc', this.pad.id, this.pad.token, donneesBloc, indexBloc, indexBlocColonne, moderation, this.identifiant, this.nom)
	},
	recupererBloc (bloc) {
		this.$socket.emit('recupererbloc', this.pad.id, bloc, this.identifiant)
	},
	mettreAJourBloc (bloc, callback) {
		this.blocs.forEach((item) => { if (item.bloc === bloc) callback(item) })
		if (this.pad.affichage === 'colonnes') {
			this.colonnes.forEach((colonne) => {
				colonne.forEach((item) => { if (item.bloc === bloc) callback(item) })
			})
		}
	},
	fermerModaleBloc () {
		this.panneauActivites = false
		this.erreurActivites = ''
		this.modale = ''
		this.mode = ''
		this.action = ''
		this.titreModale = ''
		this.colonne = 0
		this.bloc = ''
		this.titre = ''
		this.texte = ''
		this.iframe = ''
		this.vignette = ''
		this.vignetteDefaut = ''
		this.type = ''
		this.source = ''
		this.media = ''
		this.alt = ''
		this.etiquettes = []
		this.couleurEtiquette = '#1c7ed6'
		this.lien = ''
		this.progressionFichier = 0
		this.progressionVignette = 0
		this.progressionEnregistrement = false
		this.chargementLien = false
		this.chargementMedia = false
		this.chargementVignette = false
		this.resultats = {}
		this.visibilite = false
		this.visibiliteInitiale = ''
		this.donneesBloc = {}
		this.blob = ''
		this.enregistrement = false
		this.transcodage = false
		this.gererFocus()
	},
	afficherSupprimerBloc (bloc, titre, colonne) {
		this.bloc = bloc
		this.titre = titre
		this.colonne = colonne
		this.messageConfirmation = this.$t('confirmationSupprimerCapsule')
		this.typeConfirmation = 'supprimer-bloc'
		this.definirElementPrecedentCapsule(bloc)
		this.menuCapsule = null
		this.modaleConfirmation = true
		this.$socket.emit('verifiermodifierbloc', this.pad.id, bloc, this.identifiant)
		this.$nextTick(() => {
			document.querySelector('.modale .bouton')?.focus()
		})
	},
	supprimerBloc () {
		this.modaleConfirmation = false
		this.chargement = true
		this.$socket.emit('supprimerbloc', this.bloc, this.pad.id, this.pad.token, this.titre, this.identifiant, this.nom)
	},
	async afficherEnvoyerBloc (bloc, titre) {
		this.blocId = bloc
		this.titre = titre
		this.definirElementPrecedentCapsule(bloc)
		this.menuCapsule = null
		if (Object.keys(this.donneesUtilisateur).length === 0) {
			this.chargement = true
			let reponse
			try {
				reponse = await axios.post(this.hote + '/api/recuperer-donnees-auteur', {
					identifiant: this.identifiant,
					pad: this.pad.id
				}, {
					headers: { 'Content-Type': 'application/json' }
				})
			} catch (err) {
				this.chargement = false
				if (err.response?.data === 'non_autorise') {
					this.message = this.$t('actionNonAutorisee')
				} else {
					this.message = this.definirMessageErreur(err)
				}	
				return
			}
			this.chargement = false
			const padsCrees = reponse.data.padsCrees.filter((element) => {
				return parseInt(element.id, 10) !== parseInt(this.pad.id, 10)
			})
			padsCrees.sort((a, b) => {
				const a1 = a.titre.toLowerCase()
				const b1 = b.titre.toLowerCase()
				return a1 < b1 ? -1 : a1 > b1 ? 1 : 0
			})
			const padsAdmins = reponse.data.padsAdmins.filter((element) => {
				return parseInt(element.id, 10) !== parseInt(this.pad.id, 10)
			})
			padsAdmins.sort((a, b) => {
				const a1 = a.titre.toLowerCase()
				const b1 = b.titre.toLowerCase()
				return a1 < b1 ? -1 : a1 > b1 ? 1 : 0
			})
			this.donneesUtilisateur.padsCrees = padsCrees
			this.donneesUtilisateur.padsAdmins = padsAdmins
		}
		if (this.donneesUtilisateur.hasOwnProperty('padsCrees') || this.donneesUtilisateur.hasOwnProperty('padsAdmins')) {
			this.modale = 'copier-bloc'
			this.$nextTick(() => {
				document.querySelector('.modale .fermer')?.focus()
			})
		}
	},
	recupererColonnesDestination () {
		if (this.padDestination === '') { return [] }
		let colonnes = []
		const pads = [...(this.donneesUtilisateur.padsCrees || []), ...(this.donneesUtilisateur.padsAdmins || [])]
		pads.forEach((pad) => {
			if (parseInt(pad.id, 10) !== parseInt(this.padDestination, 10) || pad.affichage !== 'colonnes') { return }
			if (Array.isArray(pad.colonnes)) {
				colonnes = pad.colonnes
			} else if (typeof pad.colonnes === 'string' && pad.colonnes !== '') {
				try {
					const valeur = JSON.parse(pad.colonnes)
					if (Array.isArray(valeur)) {
						colonnes = valeur
					}
				} catch (e) {
					colonnes = []
				}
			}
		})
		return colonnes
	},
	verifierColonnesDestination () {
		return this.recupererColonnesDestination().length > 0
	},
	definirNombreColonnesDestination () {
		return this.recupererColonnesDestination()
	},
	envoyerBloc () {
		if (this.padDestination !== '' && ((this.verifierColonnesDestination() && this.colonneDestination !== '') || (!this.verifierColonnesDestination() && this.colonneDestination === ''))) {
			let donneesBloc = {}
			let token = ''
			let colonneDestination = this.colonneDestination
			this.blocs.forEach((item) => {
				if (item.bloc === this.blocId) {
					donneesBloc = item
				}
			})
			this.donneesUtilisateur.padsCrees.forEach((pad) => {
				if (parseInt(pad.id, 10) === parseInt(this.padDestination, 10)) {
					token = pad.token
				}
			})
			this.donneesUtilisateur.padsAdmins.forEach((pad) => {
				if (parseInt(pad.id, 10) === parseInt(this.padDestination, 10)) {
					token = pad.token
				}
			})
			if (colonneDestination === '') {
				colonneDestination = 0
			}
			if (Object.keys(donneesBloc).length > 0 && !donneesBloc.hasOwnProperty('texte')) {
				this.recupererBloc(donneesBloc.bloc)
				return
			}
			if (Object.keys(donneesBloc).length > 0 && token !== '') {
				this.chargement = true
				const randomHex = crypto.getRandomValues(new Uint8Array(8)).reduce((hex, byte) => hex + byte.toString(16).padStart(2, '0'), '')
				const id = 'bloc-id-' + Date.now() + randomHex
				this.$socket.emit('copierbloc', id, this.padDestination, token, donneesBloc.titre, donneesBloc.texte, donneesBloc.media, donneesBloc.iframe, donneesBloc.type, donneesBloc.source, donneesBloc.vignette, donneesBloc.couleur, colonneDestination, donneesBloc.visibilite, this.identifiant, this.nom, this.pad.id, donneesBloc.alt, donneesBloc.etiquettes)
				this.fermerModaleCopieBloc()
			}
		}
	},
	fermerModaleCopieBloc () {
		this.modale = ''
		this.blocId = ''
		this.titre = ''
		this.padDestination = ''
		this.colonneDestination = ''
		this.gererFocus()
	},
	definirClasseOrganiser () {
		if (this.blocs.length > 1 || (this.pad.affichage === 'colonnes' && this.pad.colonnes.length > 1)) {
			return true
		} else {
			return false
		}
	},
	activerModeOrganiser () {
		if (this.blocs.length > 1 || (this.pad.affichage === 'colonnes' && this.pad.colonnes.length > 1)) {
			this.chargement = true
			this.menu = ''
			this.recherche = false
			setTimeout(() => {
				this.chargement = false
				this.action = 'organiser'
				this.notification = this.$t('modeOrganiserActive')
			}, 100)
		}
	},
	desactiverModeOrganiser () {
		this.chargement = true
		this.menu = ''
		this.recherche = false
		setTimeout(() => {
			this.chargement = false
			this.action = ''
			this.notification = this.$t('modeOrganiserDesactive')
		}, 100)
	},
	demarrerDeplacerBloc () {
		if (!this.mobile && this.pad.affichage === 'colonnes') {
			this.desactiverDefilementHorizontal()
			this.defilement = false
			this.depart = 0
			this.distance = 0
		}
	},
	deplacerBloc (event) {
		if (this.pad.affichage === 'colonnes' && !this.mobile) {
			this.activerDefilementHorizontal()
		}
		this.enregistrerOrdreBlocs()
		this.$nextTick(() => {
			const blocsActifs = document.querySelectorAll('.bloc.actif')
			if (blocsActifs.length > 0) {
				blocsActifs.forEach((bloc) => {
					bloc.classList.remove('actif')
				})
			}
			let indexBloc
			if (this.pad.affichage === 'colonnes') {
				const indexColonne = event.to.getAttribute('data-index')
				indexBloc = event.newIndex
				if (this.colonnes[indexColonne][indexBloc] && this.colonnes[indexColonne][indexBloc].bloc) {
					document.querySelector('#' + this.colonnes[indexColonne][indexBloc].bloc).classList.add('actif')
					document.querySelector('#' + this.colonnes[indexColonne][indexBloc].bloc)?.focus()
				}
			} else {
				indexBloc = event.newIndex
				if (this.blocs[indexBloc] && this.blocs[indexBloc].bloc) {
					document.querySelector('#' + this.blocs[indexBloc].bloc).classList.add('actif')
					document.querySelector('#' + this.blocs[indexBloc].bloc)?.focus()
				}
			}
		})
	},
	enregistrerOrdreBlocs () {
		this.chargement = true
		if (this.pad.affichage === 'colonnes') {
			const blocs = []
			this.colonnes.forEach((colonne, indexColonne) => {
				colonne.forEach((bloc) => {
					blocs.push({ ...bloc, colonne: indexColonne })
				})
			})
			this.blocs = blocs
		}
		let ordre = 'croissant'
		if (this.pad.hasOwnProperty('ordre')) {
			ordre = this.pad.ordre
		}
		this.$socket.emit('deplacerbloc', this.blocs, this.pad.id, this.pad.affichage, ordre, this.identifiant)
	},
	calculerDeplacementBloc (item, direction) {
		let liste = this.blocs
		let indexColonne = -1
		if (this.pad.affichage === 'colonnes') {
			indexColonne = this.colonnes.findIndex((colonne) => colonne.some((bloc) => bloc.bloc === item.bloc))
			if (indexColonne === -1) return null
			liste = this.colonnes[indexColonne]
		}
		const index = liste.findIndex((bloc) => bloc.bloc === item.bloc)
		if (index === -1) return null
		let colonneCible = indexColonne
		let listeCible = liste
		let indexCible
		if (direction === 'avant' || direction === 'apres') {
			indexCible = direction === 'avant' ? index - 1 : index + 1
			if (indexCible < 0 || indexCible >= liste.length) return null
		} else if (indexColonne !== -1 && (direction === 'gauche' || direction === 'droite')) {
			colonneCible = indexColonne + (direction === 'gauche' ? -1 : 1)
			if (colonneCible < 0 || colonneCible >= this.colonnes.length) return null
			listeCible = this.colonnes[colonneCible]
			indexCible = Math.min(index, listeCible.length)
		} else {
			return null
		}
		return { liste, index, listeCible, indexCible, colonneCible }
	},
	verifierDeplacementBloc (item, direction) {
		return this.calculerDeplacementBloc(item, direction) !== null
	},
	deplacerBlocPosition (item, direction, elementFocus) {
		if (this.chargement || this.action !== 'organiser') return
		const deplacement = this.calculerDeplacementBloc(item, direction)
		if (!deplacement) return
		const { liste, index, listeCible, indexCible, colonneCible } = deplacement
		const [bloc] = liste.splice(index, 1)
		listeCible.splice(indexCible, 0, bloc)
		if (colonneCible !== -1) {
			this.annonceDeplacement = this.$t('capsuleDeplaceeColonne', { colonne: this.pad.colonnes[colonneCible], position: indexCible + 1, total: listeCible.length })
		} else {
			this.annonceDeplacement = this.$t('capsuleDeplacee', { position: indexCible + 1, total: listeCible.length })
		}
		this.enregistrerOrdreBlocs()
		this.$nextTick(() => {
			const blocActif = document.querySelector('.bloc.actif')
			if (blocActif) {
				blocActif.classList.remove('actif')
			}
			const element = document.querySelector('#' + item.bloc)
			if (!element) return
			element.classList.add('actif')
			element.scrollIntoView({ block: 'nearest', inline: 'nearest' })
			const bouton = elementFocus ? element.querySelector('.action .deplacer[data-direction="' + direction + '"]') : null
			if (bouton && !bouton.disabled) {
				bouton.focus()
			} else {
				element.focus()
			}
		})
	},
	surlignerBloc (event) {
		const blocActif = document.querySelector('.bloc.actif')
		if (blocActif && document.querySelector('#pad').contains(event.target)) {
			blocActif.classList.remove('actif')
		}
		const element = event.target.closest('.bloc') || event.target.closest('li')
		if (element && element.hasAttribute('data-bloc')) {
			if (blocActif) {
				blocActif.classList.remove('actif')
			}
			const id = element.getAttribute('data-bloc')
			document.querySelector('#' + id)?.classList.add('actif')
			document.querySelector('#' + id)?.focus()
			if (document.querySelector('#entrees')?.contains(event.target)) {
				document.querySelector('#' + id)?.scrollIntoView()
			}
		}
	},
	gererInfoCapsule (bloc) {
		this.infoCapsule = (this.infoCapsule === bloc) ? null : bloc
	},
	fermerInfoCapsule () {
		this.infoCapsule = null
	},
	gererClavierOrganiser (event, item) {
		if (event.target !== event.currentTarget || !event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
		const colonnes = this.pad.affichage === 'colonnes'
		const directions = {
			ArrowUp: 'avant',
			ArrowDown: 'apres',
			ArrowLeft: colonnes ? 'gauche' : 'avant',
			ArrowRight: colonnes ? 'droite' : 'apres'
		}
		const direction = directions[event.key]
		if (!direction) return
		event.preventDefault()
		this.deplacerBlocPosition(item, direction, false)
	}
}
