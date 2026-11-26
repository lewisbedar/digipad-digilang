import imagesLoaded from 'imagesloaded'

export default {
	afficherModaleDiaporama () {
		if (this.blocs.length > 0) {
			this.panneaux.forEach((panneau) => {
				panneau.close()
			})
			this.panneaux = []
			this.chargement = true
			this.navigationDiapositive = false
			let donneesBloc = {}
			const blocActif = document.querySelector('.bloc.actif')
			if (blocActif) {
				const bloc = blocActif.id
				this.blocs.forEach((item) => {
					if (item.bloc === bloc) {
						donneesBloc = item
					}
				})
			} else {
				donneesBloc = this.blocs[0]
				this.definirBlocActif(donneesBloc.bloc)
			}
			this.donneesBloc = donneesBloc
			if (!this.donneesBloc.hasOwnProperty('texte')) {
				this.recupererBloc(this.donneesBloc.bloc)
			}
			this.menu = ''
			this.elementPrecedent = (document.activeElement || document.body)
			this.modaleDiaporama = true
			this.rafraichirMediaDiaporama()
			this.$nextTick(() => {
				document.querySelector('#diapositive').addEventListener('keydown', this.activerClavierDiaporama)
				document.querySelector('#diapositive').addEventListener('click', this.gererFocusCommentaires)
				document.querySelector('#diapositive .fermer')?.focus()
			})
			if (this.pad.commentaires === 'actives' && this.commentairesVisibles) {
				this.$socket.emit('commentaires', donneesBloc.bloc, this.pad.id, 'diapositive', this.identifiant)
			} else {
				this.$nextTick(() => {
					this.chargerDiapositive()
				})
			}
		}
	},
	activerClavierDiaporama (event) {
		if (this.modaleConfirmation || this.modale === 'evaluations' || this.modale === 'liste-evaluations') return
		if (event.ctrlKey && event.key === 'ArrowLeft') {
			this.afficherBlocPrecedent()
		} else if (event.ctrlKey && event.key === 'ArrowRight') {
			this.afficherBlocSuivant()
		}
	},
	afficherBlocPrecedent () {
		this.chargement = true
		this.navigationDiapositive = true
		this.commentaire = ''
		const bloc = this.donneesBloc.bloc
		let indexBloc = 0
		let indexColonne = 0
		if (this.pad.affichage === 'colonnes') {
			this.colonnes.forEach((colonne, indexCol) => {
				colonne.forEach((item, index) => {
					if (item.bloc === bloc) {
						indexBloc = index
						indexColonne = indexCol
					}
				})
			})
		} else {
			this.blocs.forEach((item, index) => {
				if (item.bloc === bloc) {
					indexBloc = index
				}
			})
		}
		indexBloc--
		if (indexBloc === -1 && this.pad.affichage !== 'colonnes') {
			this.donneesBloc = this.blocs[this.blocs.length - 1]
		} else if (indexBloc !== -1 && this.pad.affichage !== 'colonnes') {
			this.donneesBloc = this.blocs[indexBloc]
		} else if (indexBloc === -1 && this.pad.affichage === 'colonnes') {
			let colonnePrecedente = null
			for (let i = indexColonne - 1; i >= 0; i--) {
				if (this.colonnes[i].length > 0) { colonnePrecedente = i; break }
			}
			if (colonnePrecedente === null) {
				for (let i = this.colonnes.length - 1; i > indexColonne; i--) {
					if (this.colonnes[i].length > 0) { colonnePrecedente = i; break }
				}
			}
			if (colonnePrecedente !== null) {
				this.donneesBloc = this.colonnes[colonnePrecedente][this.colonnes[colonnePrecedente].length - 1]
			}
		} else if (indexBloc !== -1 && this.pad.affichage === 'colonnes') {
			this.donneesBloc = this.colonnes[indexColonne][indexBloc]
		}
		this.definirBlocActif(this.donneesBloc.bloc)
		this.rafraichirMediaDiaporama()
		if (!this.donneesBloc.hasOwnProperty('texte')) {
			this.recupererBloc(this.donneesBloc.bloc)
		}
		if (this.pad.commentaires === 'actives' && this.commentairesVisibles) {
			if (this.editeurCommentaire !== '') {
				this.editeurCommentaire.content.innerHTML = ''
			}
			if (this.editionCommentaire) {
				this.annulerModifierCommentaire()
			}
			this.$socket.emit('commentaires', this.donneesBloc.bloc, this.pad.id, 'diapositive', this.identifiant)
		} else {
			this.chargerDiapositive()
		}
	},
	afficherBlocSuivant () {
		this.chargement = true
		this.navigationDiapositive = true
		this.commentaire = ''
		const bloc = this.donneesBloc.bloc
		let indexBloc = 0
		let indexColonne = 0
		if (this.pad.affichage === 'colonnes') {
			this.colonnes.forEach((colonne, indexCol) => {
				colonne.forEach((item, index) => {
					if (item.bloc === bloc) {
						indexBloc = index
						indexColonne = indexCol
					}
				})
			})
		} else {
			this.blocs.forEach((item, index) => {
				if (item.bloc === bloc) {
					indexBloc = index
				}
			})
		}
		indexBloc++
		if (indexBloc === this.blocs.length && this.pad.affichage !== 'colonnes') {
			this.donneesBloc = this.blocs[0]
		} else if (indexBloc !== this.blocs.length && this.pad.affichage !== 'colonnes') {
			this.donneesBloc = this.blocs[indexBloc]
		} else if (indexBloc === this.colonnes[indexColonne].length && this.pad.affichage === 'colonnes') {
			let colonneSuivante = null
			for (let i = indexColonne + 1; i < this.colonnes.length; i++) {
				if (this.colonnes[i].length > 0) { colonneSuivante = i; break }
			}
			if (colonneSuivante === null) {
				for (let i = 0; i <= indexColonne; i++) {
					if (this.colonnes[i].length > 0) { colonneSuivante = i; break }
				}
			}
			if (colonneSuivante !== null) {
				this.donneesBloc = this.colonnes[colonneSuivante][0]
			}
		} else if (indexBloc !== this.colonnes[indexColonne].length && this.pad.affichage === 'colonnes') {
			this.donneesBloc = this.colonnes[indexColonne][indexBloc]
		}
		this.definirBlocActif(this.donneesBloc.bloc)
		this.rafraichirMediaDiaporama()
		if (!this.donneesBloc.hasOwnProperty('texte')) {
			this.recupererBloc(this.donneesBloc.bloc)
		}
		if (this.pad.commentaires === 'actives' && this.commentairesVisibles) {
			if (this.editeurCommentaire !== '') {
				this.editeurCommentaire.content.innerHTML = ''
			}
			if (this.editionCommentaire) {
				this.annulerModifierCommentaire()
			}
			this.$socket.emit('commentaires', this.donneesBloc.bloc, this.pad.id, 'diapositive', this.identifiant)
		} else {
			this.chargerDiapositive()
		}
	},
	definirBlocActif (bloc) {
		const blocActif = document.querySelector('.bloc.actif')
		if (blocActif) {
			blocActif.classList.remove('actif')
		}
		document.querySelector('#' + bloc)?.classList.add('actif')
		document.querySelector('#' + bloc)?.focus()
	},
	definirTypeMedia () {
		const media = this.donneesBloc.media || ''
		if (this.donneesBloc.source === 'youtube' || this.donneesBloc.source === 'vimeo' || this.donneesBloc.source === 'dailymotion' || this.donneesBloc.source === 'digiview') {
			return 'video'
		} else if (this.donneesBloc.source === 'slideshare' || this.donneesBloc.source === 'soundcloud' || media.includes('clyp.it') || media.includes('vocaroo.com') || media.includes('voca.ro')) {
			return 'embed'
		} else {
			return 'document'
		}
	},
	chargerDiapositive () {
		const contenuCharge = () => {
			this.chargement = false
			this.$nextTick(() => {
				document.querySelector('#diapositive .contenu').style.height = document.querySelector('#diapositive').clientHeight - this.convertirRem(5) + 'px'
				if (this.pad.commentaires === 'actives') {
					this.genererEditeur()
				}
				const elementActif = document.activeElement
				if (!elementActif || (elementActif.id !== 'precedent' && elementActif.id !== 'suivant')) {
					document.querySelector('#diapositive .fermer')?.focus()
				}
				if (this.navigationDiapositive) {
					this.navigationDiapositive = false
					this.annoncerDiapositive()
				}
				this.definirParametreURL(this.donneesBloc.bloc)
			})
		}
		if (document.querySelector('#diapositive')) {
			document.querySelector('#diapositive .contenu').removeAttribute('style')
			switch (this.donneesBloc.type) {
			case 'audio':
				this.$nextTick(() => {
					const audio = document.querySelector('#diapositive audio')
					audio.addEventListener('loadedmetadata', () => {
						contenuCharge()
					})
					audio.addEventListener('error', () => {
						contenuCharge()
					})
					if (audio.readyState >= 2) {
						contenuCharge()
					}
				})
				break
			case 'video':
				this.$nextTick(() => {
					const video = document.querySelector('#diapositive video')
					video.addEventListener('loadedmetadata', () => {
						contenuCharge()
					})
					video.addEventListener('error', () => {
						contenuCharge()
					})
					if (video.readyState >= 2) {
						contenuCharge()
					}
				})
				break
			default:
				this.$nextTick(() => {
					imagesLoaded('#diapositive', () => {
						contenuCharge()
					})
				})
				break
			}
		} else {
			this.chargement = false
		}
	},
	annoncerDiapositive () {
		let blocs = this.blocs
		if (this.pad.affichage === 'colonnes') {
			blocs = this.colonnes.flat()
		}
		const position = blocs.findIndex((item) => item.bloc === this.donneesBloc.bloc) + 1
		let texte = (this.donneesBloc.titre || this.definirAriaLabelBloc(this.donneesBloc)) + ' ' + this.$t('par') + ' ' + this.definirNom(this.donneesBloc)
		if (position > 0) {
			texte = this.$t('libelleCible', { action: this.$t('capsulePosition', { position: position, total: blocs.length }), cible: texte })
		}
		clearTimeout(this.chronoAnnonceDiapositive)
		this.annonceDiapositive = ''
		this.chronoAnnonceDiapositive = setTimeout(() => {
			this.annonceDiapositive = texte
		}, 150)
	},
	afficherBlocURL () {
		const params = this.$pageContext.pageProps.params
		const caps = params.caps
		if (caps && caps !== '' && this.blocs.find(b => b.bloc === 'bloc-id-' + caps)) {
			this.definirBlocActif('bloc-id-' + caps)
			this.afficherModaleDiaporama()
		}
	},
	definirParametreURL (bloc) {
		const page = new URL(window.location.href)
		if (page.searchParams.has('caps')) {
			page.searchParams.set('caps', bloc.replace('bloc-id-', ''))
		} else {
			page.searchParams.append('caps', bloc.replace('bloc-id-', ''))
		}
		window.history.pushState(null, '', '?' + page.searchParams.toString())
	},
	fermerModaleDiaporama () {
		document.querySelector('#diapositive').removeEventListener('keydown', this.activerClavierDiaporama)
		document.querySelector('#diapositive').removeEventListener('click', this.gererFocusCommentaires)
		this.modaleDiaporama = false
		this.commentaires = []
		this.commentaire = ''
		this.commentaireId = ''
		this.commentaireModifie = ''
		this.editeurCommentaire = ''
		this.focusId = ''
		this.emojis = ''
		this.donneesBloc = {}
		window.history.replaceState({}, document.title, window.location.href.split('?')[0])
		const blocActif = document.querySelector('.bloc.actif')
		if (blocActif) {
			this.elementPrecedent = blocActif
		}
		this.gererFocus()
	},
	async rafraichirMediaDiaporama () {
		if (!['pdf', 'office', 'document'].includes(this.donneesBloc.type)) return
		await this.rafraichirMedia(this.donneesBloc)
		await this.preparerVisionneuse(this.donneesBloc)
	}
}
