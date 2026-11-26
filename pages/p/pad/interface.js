import { annoncer, definirElementPrecedent, gererDrag, gererFocus } from '#root/renderer/methodes-communes.js'

export default {
	fermerModaleConfirmation () {
		this.modaleConfirmation = false
		this.commentaireId = ''
		this.titre = ''
		this.messageConfirmation = ''
		this.typeConfirmation = ''
		this.gererFocus()
	},
	activerActionBloc (event) {
		if (event.target !== event.currentTarget) return
		event.preventDefault()
		if (event.target.querySelector('.media') && event.target.querySelector('.media').firstElementChild) {
			event.target.querySelector('.media').firstElementChild.click()
		}
	},
	basculerTexteCapsule (bloc) {
		const index = this.textesDeplies.indexOf(bloc)
		if (index === -1) {
			this.textesDeplies.push(bloc)
		} else {
			this.textesDeplies.splice(index, 1)
		}
	},
	definirAriaLabelBloc (item) {
		if (item.media) {
			return this.definirNomMedia(item)
		}
		return this.$t('capsuleSansTitre')
	},
	definirDescriptionBloc (item) {
		const ids = []
		if (item.visibilite === 'privee' || item.visibilite === 'masquee') {
			ids.push('statut-' + item.bloc)
		}
		if (item.media && this.action !== 'organiser') {
			ids.push('action-' + item.bloc)
		}
		if (this.action === 'organiser') {
			ids.push('instructions-organiser')
		}
		return ids.length > 0 ? ids.join(' ') : null
	},
	definirActionMedia (item) {
		if (item.type === 'image' || item.type === 'lien-image' || item.type === 'audio' || item.type === 'video' || (item.type === 'document' && this.visionneuse !== '') || item.type === 'pdf' || (item.type === 'office' && this.visionneuse !== '') || item.type === 'embed') {
			return this.$t('afficherDansVisionneuse')
		} else if (item.type === 'lien') {
			return this.$t('ouvrirLienNouvelOnglet')
		}
		return this.$t('telecharger')
	},
	definirNomMedia (item) {
		if (!item || !item.media) return ''
		if ((item.type === 'image' || item.type === 'lien-image') && this.definirTexteAlternatif(item) !== '') {
			return this.definirTexteAlternatif(item)
		}
		if (item.type === 'lien' || item.type === 'lien-image' || item.type === 'embed') {
			try {
				return new URL(item.media).hostname.replace(/^www\./, '')
			} catch {
				return item.media
			}
		}
		const fichier = this.definirNomLienFichier(item.media)
		const resultat = fichier.match(/^(.*)_[0-9a-z]+(\.[0-9a-z]+)$/i)
		if (resultat) {
			return resultat[1].replace(/[-_]+/g, ' ').trim() + resultat[2]
		}
		return fichier
	},
	definirLibelleMedia (item) {
		return this.$t('libelleCible', { action: this.definirActionMedia(item), cible: this.definirNomMedia(item) })
	},
	allerAuContenu () {
		document.querySelector('#pad')?.focus()
	},
	annoncer,
	verifierBlocVisible (bloc, colonne) {
		if (this.admin || this.pad.affichage !== 'colonnes') return true
		if (colonne === undefined) {
			colonne = this.blocs.find((item) => item.bloc === bloc)?.colonne
		}
		return colonne === undefined || !!this.affichageColonnes[colonne]
	},
	annoncerActiviteBloc (donnees, cle) {
		const texte = donnees.titre ? this.$t(cle + 'Capsule', { titre: donnees.titre }) : this.$t(cle + 'UneCapsule')
		this.annoncer(this.definirNom(donnees) + ' ' + texte.replace(/&nbsp;/g, ' '))
	},
	annoncerMessage (texte) {
		if (this.modaleDiaporama) {
			clearTimeout(this.chronoAnnonceDiapositive)
			this.annonceDiapositive = ''
			this.chronoAnnonceDiapositive = setTimeout(() => {
				this.annonceDiapositive = texte
			}, 150)
		} else {
			this.annoncer(texte)
		}
	},
	redimensionner () {
		this.fermerMenuCapsule()
		const diapositive = document.querySelector('#diapositive')
		if (diapositive) {
			const contenuDiapositive = document.querySelector('#diapositive .contenu')
			contenuDiapositive.removeAttribute('style')
			this.$nextTick(() => {
				contenuDiapositive.style.height = diapositive.clientHeight - this.convertirRem(5) + 'px'
			})
		}
		const blocs = document.querySelector('#blocs')
		if (blocs) {
			this.$nextTick(() => {
				blocs.classList.add('anime')
				blocs.addEventListener('animationend', () => {
					blocs.classList.remove('anime')
				})
			})
		}
		if (this.enregistrement) {
			this.$nextTick(() => {
				const largeur = document.querySelector('#enregistrement').offsetWidth
				const canvas = document.querySelector('#visualisation')
				canvas.width = largeur
			})
		}
	},
	fermerModale () {
		if (this.codeqr) {
			this.codeqr.clear()
			this.codeqr = null
		}
		this.modale = ''
		this.gererFocus()
	},
	empilerMessage (texte) {
		if (texte === '' || texte === this.message || this.messagesEnAttente.includes(texte)) return
		if (this.message === '') {
			this.message = texte
		} else {
			this.messagesEnAttente.push(texte)
		}
	},
	fermerMessage () {
		const suivant = this.messagesEnAttente.shift()
		if (suivant) {
			this.message = suivant
			return
		}
		this.message = ''
		this.gererFocus()
	},
	definirElementPrecedent,
	gererDefilement () {
		this.fermerMenuCapsule()
	},
	gererDrag,
	gererDrop (event) {
		event.preventDefault()
		event.stopPropagation()
		if (event.dataTransfer.files && event.dataTransfer.files[0] && this.accesAutorise && !this.recherche && this.pad.fichiers === 'actives' && ((this.admin && this.action !== 'organiser') || (!this.admin && this.pad.contributions !== 'fermees'))) {
			let indexColonne = 0
			if (this.pad.affichage === 'colonnes') {
				this.pad.colonnes.forEach((colonne, index) => {
					if (document.querySelector('#colonne' + index).contains(event.target)) {
						indexColonne = index
					}
				})
			}
			this.ouvrirModaleBloc('creation', '', indexColonne)
			this.ajouterFichier(event.dataTransfer)
		}
	},
	gererMousedown (event) {
		if (((event.target.closest('.titre') !== null && event.target.textContent !== '') || (event.target.closest('.texte') !== null && event.target.textContent !== '')) && this.pad.affichage === 'colonnes') {
			this.desactiverDefilementHorizontal()
		} else {
			const selection = document.getSelection()
			if (selection) {
				selection.removeAllRanges()
			}
		}
	},
	gererMouseup (event) {
		if (event.target.closest('.titre') === null && event.target.closest('.texte') === null && this.pad.affichage === 'colonnes') {
			setTimeout(() => {
				this.activerDefilementHorizontal()
			}, 500)
		}
	},
	gererClic (event) {
		const menuDeroulant = event.target.closest('.menu-deroulant')
		const capsule = menuDeroulant ? menuDeroulant.dataset.menuCapsule : undefined
		if (this.menuColonne !== null && (!menuDeroulant || capsule !== undefined)) {
			this.menuColonne = null
		}
		if (this.menuCapsule !== null && capsule !== this.menuCapsule) {
			this.fermerMenuCapsule()
		}
		if (this.infoCapsule !== null && !event.target.closest('.info')) {
			this.fermerInfoCapsule()
		}
	},
	gererColler (event) {
		if (event.clipboardData.files && event.clipboardData.files[0] && event.clipboardData.files[0].type.includes('image') && this.accesAutorise && !this.recherche && this.pad.fichiers === 'actives' && ((this.admin && this.action !== 'organiser') || (!this.admin && this.pad.contributions !== 'fermees')) && this.modale === '' && this.menu === '') {
			let indexColonne = 0
			if (this.pad.affichage === 'colonnes') {
				this.pad.colonnes.forEach((colonne, index) => {
					if (document.querySelector('#colonne' + index).contains(event.target)) {
						indexColonne = index
					}
				})
			}
			this.ouvrirModaleBloc('creation', '', indexColonne)
			this.ajouterFichier(event.clipboardData)
		}
	},
	gererClavier (event) {
		if (this.modaleDiaporama && !this.modaleConfirmation && this.modale !== 'evaluations' && this.modale !== 'liste-evaluations') {
			if (this.blocs.length > 1) {
				let input = false
				if (document.querySelector('#commentaire')?.contains(event.target)) {
					input = true
				} else if (document.querySelector('#commentaire-modifie')?.contains(event.target)) {
					input = true
				}
				if (input === false && event.key === 'ArrowLeft') {
					event.preventDefault()
					this.afficherBlocPrecedent()
				} else if (input === false && event.key === 'ArrowRight') {
					event.preventDefault()
					this.afficherBlocSuivant()
				}
			}
			if (event.key === 'Escape') {
				if (this.emojis !== '') {
					this.fermerEmojis()
				} else if (this.editionCommentaire) {
					this.annulerModifierCommentaire()
				} else {
					this.fermerModaleDiaporama()
				}
			} else if (event.key === 'Tab') {
				const modale = document.querySelector('#conteneur-diaporama')
				this.piegerFocus(event, modale)
			}
		} else if (event.key === 'Escape' && this.message !== '') {
			this.fermerMessage()
		} else if (event.key === 'Escape' && this.modaleConfirmation) {
			this.fermerModaleConfirmation()
		} else if (event.key === 'Escape' && this.modale === 'colonne') {
			this.fermerModaleColonne()
		} else if (event.key === 'Escape' && this.modale === 'bloc') {
			this.fermerModaleBloc()
		} else if (event.key === 'Escape' && this.modale === 'admins') {
			this.fermerModaleAdmins()
		} else if (event.key === 'Escape' && this.modale === 'commentaires') {
			if (this.emojis !== '') {
				this.fermerEmojis()
			} else if (this.editionCommentaire) {
				this.annulerModifierCommentaire()
			} else {
				this.fermerModaleCommentaires()
			}
		} else if (event.key === 'Escape' && this.modale === 'evaluations') {
			this.fermerModaleEvaluations()
		} else if (event.key === 'Escape' && this.modale === 'liste-evaluations') {
			this.fermerModaleListeEvaluations()
		} else if (event.key === 'Escape' && this.modale === 'modifier-nom') {
			this.fermerModaleModifierNom()
		} else if (event.key === 'Escape' && this.modale === 'mot-de-passe') {
			this.fermerModaleMotDePasse()
		} else if (event.key === 'Escape' && this.modale === 'modifier-mot-de-passe') {
			this.fermerModaleModifierMotDePasse()
		} else if (event.key === 'Escape' && this.modale === 'copier-bloc') {
			this.fermerModaleCopieBloc()
		} else if (event.key === 'Escape' && this.modale !== '' && !this.transcodage && !this.progressionEnregistrement) {
			this.fermerModale()
		} else if (event.key === 'Escape' && this.menu === 'options') {
			this.fermerMenuOptions()
		} else if (event.key === 'Escape' && this.menu !== '') {
			this.fermerMenu()
		} else if (event.key === 'Tab') {
			if (this.message !== '') {
				const modale = document.querySelector('#message')
				this.piegerFocus(event, modale)
			} else if (this.modaleConfirmation || this.modale !== '') {
				const modale = document.querySelector('.modale')
				this.piegerFocus(event, modale)
			} else if (this.menu !== '') {
				const menu = document.querySelector('.menu.ouvert')
				this.piegerFocus(event, menu)
			} else if (this.panneaux.length > 0) {
				let panneau = event.target.closest('.jsPanel')
				if (panneau) {
					this.piegerFocus(event, panneau)
				} else {
					panneau = [...document.querySelectorAll('.jsPanel')].pop()
					if (panneau) {
						panneau.querySelector('.jsPanel-controlbar button').focus()
						this.piegerFocus(event, panneau)
					}
				}
			}
		}
	},
	gererFocus,
	gererFocusCommentaires (event) {
		if (event.target.closest('li') === null) {
			this.focusId = ''
		}
	},
	piegerFocus (event, conteneur) {
		if (!conteneur) return
		const verifierElementVisible = el => el.offsetWidth || el.offsetHeight || el.getClientRects().length
		const elementsFocalisables = Array.from(conteneur.querySelectorAll('a[href], button, textarea, input, select, iframe, audio[controls], video[controls], [tabindex]:not([tabindex="-1"])')).filter(el => !el.disabled && (el.tabIndex >= 0 || el.hasAttribute('controls')) && verifierElementVisible(el))
		if (elementsFocalisables.length === 0) return
		const premier = elementsFocalisables[0]
		const dernier = elementsFocalisables[elementsFocalisables.length - 1]
		if (event.shiftKey) {
			if (document.activeElement === premier) {
				event.preventDefault()
				dernier.focus()
			}
		} else {
			if (document.activeElement === dernier) {
				event.preventDefault()
				premier.focus()
			}
		}
	},
	gererClavierRadio (event) {
		const radios = [...event.currentTarget.querySelectorAll('[role="radio"]')]
		const index = radios.indexOf(event.target)
		if (index === -1) return
		let suivant
		switch (event.key) {
		case 'ArrowDown':
		case 'ArrowRight':
			suivant = (index + 1) % radios.length
			break
		case 'ArrowUp':
		case 'ArrowLeft':
			suivant = (index - 1 + radios.length) % radios.length
			break
		case 'Home':
			suivant = 0
			break
		case 'End':
			suivant = radios.length - 1
			break
		default:
			return
		}
		event.preventDefault()
		radios[suivant].focus()
	},
	gererClavierMenu (event, id) {
		const items = [...document.querySelectorAll('#' + id + ' [role="menuitem"]')]
		if (items.length === 0) return
		const index = items.indexOf(document.activeElement)
		const options = { preventScroll: id.startsWith('menu-capsule-') }
		switch (event.key) {
		case 'ArrowDown':
			event.preventDefault()
			items[(index + 1) % items.length].focus(options)
			break
		case 'ArrowUp':
			event.preventDefault()
			items[(index - 1 + items.length) % items.length].focus(options)
			break
		case 'Home':
			event.preventDefault()
			items[0].focus(options)
			break
		case 'End':
			event.preventDefault()
			items[items.length - 1].focus(options)
			break
		case 'Escape':
		case 'Tab':
			if (this.menu !== '') {
				this.menu = ''
			}
			if (this.menuColonne !== null) {
				this.menuColonne = null
			}
			if (this.menuCapsule !== null) {
				this.menuCapsule = null
			}
			this.gererFocus()
			break
		}
	}
}
