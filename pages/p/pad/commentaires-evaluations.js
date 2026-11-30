import stripTags from 'voca/strip_tags'

export default {
	rafraichirCommentaires (bloc) {
		this.$socket.emit('commentaires', bloc, this.pad.id, 'rafraichir', this.identifiant)
	},
	verifierModaleCommentaires (bloc) {
		return (this.modale === 'commentaires' && this.bloc === bloc) || (this.modaleDiaporama && this.donneesBloc.bloc === bloc)
	},
	synchroniserCommentaires (bloc, commentaires, commentairesEnAttente) {
		this.mettreAJourBloc(bloc, (item) => {
			item.commentaires = commentaires
			item.commentairesEnAttente = commentairesEnAttente
		})
	},
	autoriserCommentaire (id) {
		this.chargement = true
		let bloc = this.bloc
		if (Object.keys(this.donneesBloc).length > 0) {
			bloc = this.donneesBloc.bloc
		}
		this.$socket.emit('autorisercommentaire', this.pad.id, bloc, id, this.identifiant, this.nom)
	},
	ouvrirModaleCommentaires (bloc, titre) {
		this.chargement = true
		this.bloc = bloc
		this.titre = titre
		this.$socket.emit('commentaires', bloc, this.pad.id, 'discussion', this.identifiant)
	},
	envoyerCommentaire (event) {
		event.preventDefault()
		let bloc = this.bloc
		if (Object.keys(this.donneesBloc).length > 0) {
			bloc = this.donneesBloc.bloc
		}
		if (this.commentaire !== '') {
			this.commentaireEnvoye = bloc
			this.$socket.emit('commenterbloc', bloc, this.pad.id, this.titre, this.formaterHTML(this.commentaire), this.identifiant, this.nom)
			this.commentaire = ''
			this.commentaireId = ''
			this.commentaireModifie = ''
			if (this.editeurCommentaire !== '') {
				this.editeurCommentaire.content.innerHTML = ''
			}
			this.emojis = ''
			this.focusId = ''
		}
	},
	afficherModifierCommentaire (id, texte) {
		this.commentaireId = id
		this.commentaireModifie = texte
		this.editionCommentaire = true
		this.emojis = ''
		this.$nextTick(() => {
			const actions = this.definirActionsEditeur('commentaire-modifie')
			const editeur = pell.init({
				element: document.querySelector('#commentaire-modifie'),
				onChange: (html) => {
					this.commentaireModifie = html
				},
				actions: actions,
				classes: { actionbar: 'boutons-editeur-commentaire', button: 'bouton-editeur', content: 'contenu-editeur-commentaire', selected: 'bouton-actif' },
				label: this.$t('modifierCommentaire'),
				actionbarLabel: this.$t('miseEnForme'),
				keyLabels: { ctrl: this.$t('toucheCtrl'), shift: this.$t('toucheMaj') }
			})
			editeur.content.innerHTML = this.formaterHTML(this.commentaireModifie)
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
			this.initialiserChampCouleur(editeur, 'couleur-texte-commentaire-modifie')
			editeur.content.focus()
			this.placerCurseurFin(editeur.content)
		})
	},
	placerCurseurFin (element) {
		let noeud = element
		while (noeud.lastChild && noeud.lastChild.nodeType === 1 && noeud.lastChild.nodeName !== 'BR') {
			noeud = noeud.lastChild
		}
		const range = document.createRange()
		if (noeud.lastChild && noeud.lastChild.nodeName === 'BR') {
			range.setStartBefore(noeud.lastChild)
		} else if (noeud.lastChild && noeud.lastChild.nodeType === 3) {
			range.setStart(noeud.lastChild, noeud.lastChild.length)
		} else {
			range.selectNodeContents(noeud)
			range.collapse(false)
		}
		range.collapse(true)
		const selection = window.getSelection()
		selection.removeAllRanges()
		selection.addRange(range)
	},
	annulerModifierCommentaire () {
		const id = this.commentaireId
		this.commentaireId = ''
		this.commentaireModifie = ''
		this.editionCommentaire = false
		this.emojis = ''
		this.$nextTick(() => {
			document.querySelector('#commentaire-' + id + ' .action button')?.focus()
		})
	},
	modifierCommentaire () {
		let bloc = this.bloc
		if (Object.keys(this.donneesBloc).length > 0) {
			bloc = this.donneesBloc.bloc
		}
		const id = this.commentaireId
		this.commentaireEnregistre = id
		this.$socket.emit('modifiercommentaire', bloc, this.pad.id, this.commentaireId, this.formaterHTML(this.commentaireModifie), this.identifiant)
		this.commentaireId = ''
		this.commentaireModifie = ''
		this.editionCommentaire = false
		this.emojis = ''
		this.$nextTick(() => {
			document.querySelector('#commentaire-' + id + ' .action button')?.focus()
		})
	},
	afficherSupprimerCommentaire (id) {
		this.editionCommentaire = false
		this.commentaireId = id
		this.messageConfirmation = this.$t('confirmationSupprimerCommentaire')
		this.typeConfirmation = 'supprimer-commentaire'
		this.elementPrecedent = (document.activeElement || document.body)
		this.modaleConfirmation = true
		this.$nextTick(() => {
			document.querySelector('.modale .bouton')?.focus()
		})
	},
	supprimerCommentaire () {
		this.modaleConfirmation = false
		let bloc = this.bloc
		if (Object.keys(this.donneesBloc).length > 0) {
			bloc = this.donneesBloc.bloc
		}
		this.commentaireSupprime = this.commentaireId
		this.$socket.emit('supprimercommentaire', bloc, this.pad.id, this.commentaireId, this.identifiant)
		this.fermerModaleConfirmation()
	},
	annoncerEvaluation (bloc, message) {
		const item = this.blocs.find((element) => element.bloc === bloc)
		this.annoncerMessage(item ? message + ' ' + this.definirLibelleEvaluations(item.evaluations) : message)
	},
	genererEditeur () {
		if (this.editeurCommentaire === '' && document.querySelector('#commentaire')) {
			const actions = this.definirActionsEditeur('commentaire')
			this.editeurCommentaire = pell.init({
				element: document.querySelector('#commentaire'),
				onChange: (html) => {
					this.commentaire = html
				},
				actions: actions,
				classes: { actionbar: 'boutons-editeur-commentaire', button: 'bouton-editeur', content: 'contenu-editeur-commentaire', selected: 'bouton-actif' },
				label: this.$t('ecrireCommentaire'),
				actionbarLabel: this.$t('miseEnForme'),
				keyLabels: { ctrl: this.$t('toucheCtrl'), shift: this.$t('toucheMaj') }
			})
			this.editeurCommentaire.content.onpaste = (event) => {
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
			this.initialiserChampCouleur(this.editeurCommentaire, 'couleur-texte-commentaire')
		}
	},
	definirActionsEditeur (type) {
		const actions = [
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
					if (element.tagName === 'FONT' && element.color !== null) {
						couleurActuelle = element.color
					} else {
						element = element.parentNode
					}
					i++
				}
				const champ = document.querySelector('#couleur-texte-' + type)
				if (champ === null) {
					return
				}
				champ.value = couleurActuelle !== '' ? couleurActuelle : '#1f2937'
				this.ouvrirSelecteurCouleur(champ)
			} },
			{ name: 'lien', shortcut: 'k', title: this.$t('lien'), icon: '<i class="material-icons" aria-hidden="true">link</i>', result: () => {
				let i = 0
				let lienActuel = ''
				let element = window.getSelection()?.focusNode?.parentNode ?? null
				while (i < 6 && lienActuel === '' && element !== null) {
					if (element.href && element.href !== null) {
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
			{ name: 'emojis', controls: 'emojis', title: this.$t('emoticones'), icon: '<i class="material-icons" aria-hidden="true">insert_emoticon</i>', result: () => { this.afficherEmojis(type) } },
			{ name: 'supprimer-formatage', title: this.$t('supprimerFormatage'), icon: '<i class="material-icons" aria-hidden="true">format_clear</i>', result: () => {
				pell.exec('removeFormat')
			} }
		]
		return actions
	},
	afficherEmojis (type) {
		if (type === 'commentaire' && this.emojis !== 'commentaire') {
			this.emojis = 'commentaire'
		} else if (type === 'commentaire' && this.emojis === 'commentaire') {
			this.emojis = ''
		} else if (type === 'commentaire-modifie' && this.emojis !== 'commentaire-modifie') {
			this.emojis = 'commentaire-modifie'
		} else if (type === 'commentaire-modifie' && this.emojis === 'commentaire-modifie') {
			this.emojis = ''
		}
		if (this.emojis !== '') {
			this.$nextTick(() => {
				document.querySelector('#emojis button[tabindex="0"]')?.focus()
			})
		}
	},
	fermerEmojis () {
		document.querySelector('#' + this.emojis + ' [data-action="emojis"]')?.focus()
		this.emojis = ''
	},
	insererEmoji (emoji) {
		pell.exec('insertText', emoji)
	},
	fermerModaleCommentaires () {
		document.querySelector('#discussion').removeEventListener('click', this.gererFocusCommentaires)
		const bloc = this.bloc
		const elementPrecedent = this.elementPrecedentCommentaires
		this.elementPrecedentCommentaires = null
		this.modale = ''
		this.commentaires = []
		this.commentaire = ''
		this.commentaireId = ''
		this.commentaireModifie = ''
		this.editeurCommentaire = ''
		this.editionCommentaire = false
		this.focusId = ''
		this.emojis = ''
		this.bloc = ''
		this.titre = ''
		this.$nextTick(() => {
			if (elementPrecedent && elementPrecedent.isConnected) {
				elementPrecedent.focus()
			} else {
				document.querySelector('#' + bloc + ' .bouton-commentaires')?.focus()
			}
		})
	},
	verifierUtilisateurEvaluation (evaluations) {
		if (evaluations && evaluations.length > 0) {
			let capsuleEvaluee = false
			evaluations.forEach((evaluation) => {
				if (evaluation.identifiant === this.identifiant) {
					capsuleEvaluee = true
				}
			})
			return capsuleEvaluee
		} else {
			return false
		}
	},
	definirEvaluationCapsule (evaluations) {
		if (evaluations && evaluations.length > 0) {
			let note = 0
			evaluations.forEach((evaluation) => {
				note = note + evaluation.etoiles
			})
			if (note > 0) {
				return Math.round(note / evaluations.length)
			} else {
				return 0
			}
		} else {
			return 0
		}
	},
	definirLibelleEvaluations (evaluations) {
		if (!evaluations || evaluations.length === 0) {
			return this.$t('aucuneEvaluationCapsule')
		}
		const libelle = this.$t(evaluations.length > 1 ? 'noteMoyenneEvaluations' : 'noteMoyenneEvaluation', { note: this.definirEvaluationCapsule(evaluations), nombre: evaluations.length })
		if (this.verifierUtilisateurEvaluation(evaluations) === true) {
			return libelle + '. ' + this.$t('capsuleEvalueeParVous')
		}
		return libelle
	},
	ouvrirModaleEvaluations (bloc, titre, evaluations) {
		this.bloc = bloc
		this.titre = titre
		if (evaluations !== '') {
			this.evaluations = evaluations
			evaluations.forEach((evaluation) => {
				if (evaluation.identifiant === this.identifiant) {
					this.evaluationId = evaluation.id
					this.evaluation = evaluation.etoiles
				}
			})
		}
		this.elementPrecedent = (document.activeElement || document.body)
		this.modale = 'evaluations'
		this.$nextTick(() => {
			document.querySelector('.modale .fermer')?.focus()
		})
	},
	envoyerEvaluation () {
		let bloc = this.bloc
		if (Object.keys(this.donneesBloc).length > 0) {
			bloc = this.donneesBloc.bloc
		} else {
			this.chargement = true
		}
		this.$socket.emit('evaluerbloc', bloc, this.pad.id, this.titre, this.evaluation, this.identifiant, this.nom)
		this.fermerModaleEvaluations()
	},
	modifierEvaluation () {
		let bloc = this.bloc
		if (Object.keys(this.donneesBloc).length > 0) {
			bloc = this.donneesBloc.bloc
		} else {
			this.chargement = true
		}
		if (this.evaluation === 0) {
			this.$socket.emit('supprimerevaluation', bloc, this.pad.id, this.evaluationId, this.identifiant)
		} else {
			this.$socket.emit('modifierevaluation', bloc, this.pad.id, this.evaluationId, this.evaluation, this.identifiant)
		}
		this.fermerModaleEvaluations()
	},
	fermerModaleEvaluations () {
		this.modale = ''
		this.evaluations = []
		this.evaluation = 0
		this.evaluationId = ''
		this.listeEvaluations = []
		this.bloc = ''
		this.titre = ''
		this.gererFocus()
	},
	ouvrirModaleListeEvaluations (bloc) {
		this.chargement = true
		this.bloc = bloc
		this.elementPrecedent = (document.activeElement || document.body)
		this.$socket.emit('evaluations', bloc, this.pad.id, this.identifiant)
	},
	fermerModaleListeEvaluations () {
		this.modale = ''
		this.listeEvaluations = []
		this.bloc = ''
		this.gererFocus()
	}
}
