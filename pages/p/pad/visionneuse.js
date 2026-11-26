import escapeHtml from 'voca/escape_html'
import DOMPurify from 'dompurify'
import ClipboardJS from 'clipboard'

const surveillancesFocusVisionneuse = new WeakMap()

export default {
	retirerVisionneuseEnCours (bloc) {
		this.visionneusesEnCours = this.visionneusesEnCours.filter((e) => e !== bloc)
	},
	async afficherVisionneuse (item) {
		if (!this.panneaux.map((e) => { return e.id }).includes('panneau_' + item.bloc) && !this.visionneusesEnCours.includes(item.bloc)) {
			this.visionneusesEnCours.push(item.bloc)
			const imageId = 'image-' + Date.now()
			const titreMedia = item.titre || this.definirNomMedia(item)
			let html = ''
			let urlMedia = ''
			let urlMediaHote
			try {
				this.elementPrecedent = (document.activeElement || document.body)
				await this.rafraichirMedia(item)
				urlMedia = this.stockage === 's3' && item.mediaUrl ? item.mediaUrl : this.definirCheminFichiers() + '/' + this.pad.id + '/' + item.media
				urlMediaHote = this.stockage === 's3' && item.mediaUrl ? item.mediaUrl : this.definirCheminFichiersHote() + '/' + this.pad.id + '/' + item.media
				if (item.type === 'document' || item.type === 'office') {
					urlMediaHote = await this.definirLienFichierVisionneuse(item) || urlMediaHote
				}
				switch (item.type) {
				case 'image':
					html = '<span id="' + imageId + '" class="image"><img src="' + escapeHtml(urlMedia) + '" alt="' + escapeHtml(this.definirTexteAlternatif(item)) + '"></span>'
					break
				case 'lien-image':
					html = '<span id="' + imageId + '" class="image"><img src="' + escapeHtml(item.media) + '" alt="' + escapeHtml(this.definirTexteAlternatif(item)) + '"></span>'
					break
				case 'audio':
					html = '<audio controls preload="metadata" src="' + escapeHtml(urlMedia) + '" aria-label="' + escapeHtml(titreMedia) + '"></audio>'
					break
				case 'video':
					html = '<video controls playsinline crossOrigin="anonymous" src="' + escapeHtml(urlMedia) + '" aria-label="' + escapeHtml(titreMedia) + '"></video>'
					break
				case 'pdf':
					html = '<iframe src="' + escapeHtml(this.definirLienVisionneuse('/pdfjs/web/viewer.html?lang=' + this.langue + '&file=', urlMediaHote)) + '" title="' + escapeHtml(titreMedia) + '" allowfullscreen></iframe>'
					break
				case 'document':
				case 'office':
					html = '<iframe src="' + escapeHtml(this.definirLienVisionneuse(this.visionneuse, urlMediaHote)) + '" title="' + escapeHtml(titreMedia) + '" allowfullscreen></iframe>'
					break
				case 'embed':
					if (item.source === 'etherpad') {
						html = '<iframe src="' + escapeHtml(item.media) + '?userName=' + encodeURIComponent(this.nom) + '" title="' + escapeHtml(titreMedia) + '" allowfullscreen></iframe>'
					} else if (this.verifierURL(item.iframe)) {
						html = '<iframe src="' + escapeHtml(item.iframe) + '" title="' + escapeHtml(titreMedia) + '" allow="autoplay; fullscreen"></iframe>'
					} else {
						html = '<div class="html">' + DOMPurify.sanitize(item.iframe, { ADD_TAGS: ['iframe'], ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder'] }) + '</div>'
					}
					break
				}
			} catch (err) {
				this.retirerVisionneuseEnCours(item.bloc)
				throw err
			}
			this.$nextTick(() => {
				try {
					let clipboardVisionneuse = null
					let panzoomInstance = null
					let panzoomTarget = null
					let largeurPanneau = '320px'
					let hauteurPanneau = '312px'
					let position = 'center'
					if (document.querySelector('#page').offsetWidth > 1023) {
						largeurPanneau = '948px'
						hauteurPanneau = '940px'
						position = { my: 'center', at: 'center', offsetX: this.convertirRem(2), offsetY: this.convertirRem(2) }
					} else if (document.querySelector('#page').offsetWidth < 1024 && document.querySelector('#page').offsetWidth > 359) {
						largeurPanneau = document.querySelector('#page').offsetWidth - this.convertirRem(7) + 'px'
						hauteurPanneau = '500px'
						if (parseInt(largeurPanneau, 10) < 328) {
							largeurPanneau = '328px'
						}
						position = { my: 'center', at: 'center', offsetX: this.convertirRem(2), offsetY: this.convertirRem(2) }
					}
					if (parseInt(hauteurPanneau, 10) > (document.querySelector('#page').offsetHeight - this.convertirRem(7))) {
						hauteurPanneau = document.querySelector('#page').offsetHeight - this.convertirRem(7) + 'px'
					}
					const snapOptions = this.definirOptionsSnap()
					const panneau = jsPanel.create({
						id: 'panneau_' + item.bloc,
						animateIn: 'jsPanelFadeIn',
						animateOut: 'jsPanelFadeOut',
						iconfont: 'material-icons',
						closeOnEscape: true,
						border: '4px solid ' + item.couleur,
						headerTitle: this.echapperHTML(titreMedia),
						position: position,
						maximizedMargin: 0,
						syncMargins: true,
						resizeit: {
							minWidth: 200,
							minHeight: 150
						},
						panelSize: {
							width: largeurPanneau,
							height: hauteurPanneau
						},
						content: html,
						callback: (panel) => {
							panel.setAttribute('role', 'dialog')
							panel.setAttribute('aria-label', titreMedia)
							panel.querySelectorAll('iframe:not([title])').forEach((iframe) => {
								iframe.title = titreMedia
							})
							panel.setControlStatus('normalize', 'hide')
							panel.setControlStatus('minimize', 'remove')
							document.querySelector('#masque').classList.add('ouvert')
							if (item.type === 'image' || item.type === 'lien-image') {
								document.querySelector('#' + imageId + ' img').style.maxHeight = document.querySelector('#' + panel.id + ' .jsPanel-content').clientHeight + 'px'
								const image = document.querySelector('#' + imageId)
								const panzoom = Panzoom(image, {
									maxScale: 10,
									minScale: 0.5,
									panOnlyWhenZoomed: true
								})
								image.parentElement.addEventListener('wheel', panzoom.zoomWithWheel)
								panzoomInstance = panzoom
								panzoomTarget = image.parentElement
								panel.addControl({
									html: '<span class="material-icons">adjust</span>',
									name: 'dezoom',
									ariaLabel: this.$t('recentrer'),
									handler: () => {
										document.querySelector('#' + imageId + ' img').style.maxHeight = document.querySelector('#' + panel.id + ' .jsPanel-content').clientHeight + 'px'
										panzoom.reset()
									},
									afterInsert: (control) => {
										control.title = this.$t('recentrer')
									}
								})
								panel.querySelector('.jsPanel-btn-dezoom').addEventListener('keydown', (e) => {
									if (e.key === 'Enter' || e.key === ' ') {
										e.preventDefault()
										e.stopPropagation()
										document.querySelector('#' + imageId + ' img').style.maxHeight = document.querySelector('#' + panel.id + ' .jsPanel-content').clientHeight + 'px'
										panzoom.reset()
									}
								})
							} else if (item.type === 'audio') {
								panel.resize({
									width: largeurPanneau,
									height: '150px'
								}).reposition()
								panel.addControl({
									html: '<a class="material-icons telecharger" download href="' + escapeHtml(urlMedia) + '" target="_blank" title="' + this.$t('telecharger') + '" aria-label="' + this.$t('telecharger') + '">file_download</a>',
									name: 'telecharger',
									handler: () => {}
								})
								this.configurerBoutonTelecharger(panel, item.type === 'pdf' ? this.$t('telechargerPdfLecteurEcran') : this.$t('telecharger'))
							} else if (item.type === 'embed') {
								panel.addControl({
									html: '<span class="material-icons">link</span>',
									name: 'copier-lien',
									ariaLabel: this.$t('copierLien'),
									handler: () => {},
									afterInsert: (control) => {
										control.title = this.$t('copierLien')
										let lien
										if (item.source === 'etherpad') {
											lien = item.media
										} else if (this.verifierURL(item.iframe)) {
											lien = item.iframe
										} else {
											lien = (item.iframe.match(/<iframe [^>]*src="[^"]*"[^>]*>/g) || []).map(x => x.replace(/.*src="([^"]*)".*/, '$1'))[0] || ''
										}
										clipboardVisionneuse = new ClipboardJS(panel.querySelector('.jsPanel-btn-copier-lien'), {
											text: () => {
												return lien
											}
										})
										clipboardVisionneuse.on('success', () => {
											panel.querySelector('.jsPanel-btn-copier-lien')?.focus()
											this.notification = this.$t('lienCopie')
										})
									}
								})
								panel.querySelector('.jsPanel-btn-copier-lien').addEventListener('keydown', (e) => {
									if (e.key === 'Enter' || e.key === ' ') {
										e.preventDefault()
										e.stopPropagation()
										e.target.click()
									}
								})
							} else if (item.type === 'pdf' || item.type === 'document' || item.type === 'office') {
								panel.addControl({
									html: '<a class="material-icons telecharger" download href="' + escapeHtml(urlMedia) + '" target="_blank" title="' + this.$t('telecharger') + '" aria-label="' + this.$t('telecharger') + '">file_download</a>',
									name: 'telecharger',
									handler: () => {}
								})
								this.configurerBoutonTelecharger(panel, item.type === 'pdf' ? this.$t('telechargerPdfLecteurEcran') : this.$t('telecharger'))
							}
							if (panel.querySelector('.jsPanel-btn-smallify')) {
								panel.querySelector('.jsPanel-btn-smallify').title = this.$t('plier')
								panel.querySelector('.jsPanel-btn-smallify').ariaLabel = this.$t('plier')
								panel.querySelector('.jsPanel-btn-smallify').addEventListener('keydown', (e) => {
									if (e.key === 'Enter' || e.key === ' ') {
										e.preventDefault()
										e.stopPropagation()
										if (panel.status === 'smallified') {
											panel.unsmallify()
										} else {
											panel.smallify()
										}
									}
								})
							}
							if (panel.querySelector('.jsPanel-btn-normalize')) {
								panel.querySelector('.jsPanel-btn-normalize').title = this.$t('normaliser')
								panel.querySelector('.jsPanel-btn-normalize').ariaLabel = this.$t('normaliser')
								panel.querySelector('.jsPanel-btn-normalize').addEventListener('keydown', (e) => {
									if (e.key === 'Enter' || e.key === ' ') {
										e.preventDefault()
										e.stopPropagation()
										panel.normalize()
										panel.querySelector('.jsPanel-btn-maximize')?.focus()
									}
								})
							}
							if (panel.querySelector('.jsPanel-btn-maximize')) {
								panel.querySelector('.jsPanel-btn-maximize').title = this.$t('maximiser')
								panel.querySelector('.jsPanel-btn-maximize').ariaLabel = this.$t('maximiser')
								panel.querySelector('.jsPanel-btn-maximize').addEventListener('keydown', (e) => {
									if (e.key === 'Enter' || e.key === ' ') {
										e.preventDefault()
										e.stopPropagation()
										panel.maximize()
										panel.querySelector('.jsPanel-btn-normalize')?.focus()
									}
								})
							}
							if (panel.querySelector('.jsPanel-btn-close')) {
								panel.querySelector('.jsPanel-btn-close').title = this.$t('fermer')
								panel.querySelector('.jsPanel-btn-close').ariaLabel = this.$t('fermer')
								panel.querySelector('.jsPanel-btn-close').addEventListener('keydown', (e) => {
									if (e.key === 'Enter' || e.key === ' ') {
										e.preventDefault()
										e.stopPropagation()
										panel.close()
									}
								})
							}
						},
						onmaximized: (panel) => {
							if (item.type === 'image' || item.type === 'lien-image') {
								document.querySelector('#' + imageId + ' img').style.maxHeight = document.querySelector('#' + panel.id + ' .jsPanel-content').clientHeight + 'px'
							}
						},
						onbeforeclose: (panel) => {
							if (clipboardVisionneuse) {
								clipboardVisionneuse.destroy()
								clipboardVisionneuse = null
							}
							const panneaux = document.querySelectorAll('.jsPanel')
							if (document.querySelector('#masque') && panneaux.length === 1) {
								document.querySelector('#masque').classList.remove('ouvert')
							}
							const indexPanneau = this.panneaux.findIndex(panneau => panneau.id === panel.id)
							if (indexPanneau !== -1) {
								this.panneaux.splice(indexPanneau, 1)
							}
							if (panzoomTarget && panzoomInstance) {
								panzoomTarget.removeEventListener('wheel', panzoomInstance.zoomWithWheel)
								panzoomInstance = null
								panzoomTarget = null
							}
							if (this.panneaux.length === 0) {
								this.gererFocus()
							} else {
								this.$nextTick(() => {
									const id = this.panneaux[this.panneaux.length - 1].id
									if (id) {
										this.elementPrecedent = document.querySelector('#' + id.replace('panneau_', '')) || document.body
										document.querySelector('#' + id + ' .jsPanel-btn-close')?.focus()
									}
								})
							}
							return true
						},
						dragit: {
							snap: snapOptions
						}
					})
					this.panneaux.push(panneau)
					if (item.type === 'document' || item.type === 'office') {
						const iframe = panneau.querySelector('.jsPanel-content iframe')
						iframe?.addEventListener('load', () => {
							this.surveillerFocusVisionneuse(iframe, '#' + panneau.id + ' .jsPanel-btn-close')
						})
					}
					this.$nextTick(() => {
						if (item.type === 'pdf' && document.querySelector('#panneau_' + item.bloc + ' .jsPanel-btn-telecharger')) {
							document.querySelector('#panneau_' + item.bloc + ' .jsPanel-btn-telecharger').focus()
						} else {
							document.querySelector('#panneau_' + item.bloc + ' .jsPanel-btn-close')?.focus()
						}
					})
				} finally {
					this.retirerVisionneuseEnCours(item.bloc)
				}
			})
		}
	},
	configurerBoutonTelecharger (panel, libelle) {
		const bouton = panel.querySelector('.jsPanel-btn-telecharger')
		if (!bouton) return
		const lien = bouton.querySelector('a')
		lien.tabIndex = -1
		lien.removeAttribute('aria-label')
		bouton.title = libelle
		bouton.ariaLabel = libelle
		bouton.addEventListener('keydown', (e) => {
			if (e.key === 'Enter' || e.key === ' ') {
				e.preventDefault()
				e.stopPropagation()
				lien.click()
			}
		})
	},
	definirOptionsSnap () {
		let snapOptions
		if (window.innerHeight < window.innerWidth) {
			snapOptions = {
				sensitivity: 40,
				repositionOnSnap: true,
				resizeToPreSnap: true,
				snapLeftTop: (panel) => {
					panel.resize({ width: '50%', height: '100%' })
				},
				snapRightTop: (panel) => {
					panel.resize({ width: '50%', height: '100%' })
				},
				snapLeftBottom: (panel) => {
					panel.resize({ width: '50%', height: '100%' })
				},
				snapRightBottom: (panel) => {
					panel.resize({ width: '50%', height: '100%' })
				},
				snapCenterTop: false,
				snapRightCenter: false,
				snapCenterBottom: false,
				snapLeftCenter: false
			}
		} else {
			snapOptions = {
				sensitivity: 15,
				repositionOnSnap: true,
				resizeToPreSnap: true,
				snapCenterTop: (panel) => {
					panel.resize({ width: '100%', height: '50%' })
				},
				snapCenterBottom: (panel) => {
					panel.resize({ width: '100%', height: '50%' })
				},
				snapLeftTop: false,
				snapRightCenter: false,
				snapRightBottom: false,
				snapRightTop: false,
				snapLeftBottom: false,
				snapLeftCenter: false
			}
		}
		return snapOptions
	},
	definirLienVisionneuse (base, url) {
		if (!url) return 'about:blank'
		return base + encodeURIComponent(url)
	},
	async definirLienFichierVisionneuse (item) {
		if (this.stockage !== 'fs' || this.pad.acces === 'public' || !item || !item.media) return null
		try {
			const url = await this.recupererLienFichier(this.pad.id, item.media, false, item.bloc, true)
			return url ? this.hote + url : null
		} catch {
			return null
		}
	},
	async preparerVisionneuse (item) {
		this.lienFichierVisionneuse = ''
		if (this.visionneuse === '' || !item || (item.type !== 'document' && item.type !== 'office')) return
		const url = await this.definirLienFichierVisionneuse(item)
		if (url && this.donneesBloc.bloc === item.bloc) this.lienFichierVisionneuse = url
	},
	definirLienDocumentVisionneuse () {
		if (this.lienFichierVisionneuse !== '') return this.lienFichierVisionneuse
		return this.stockage === 's3' && this.donneesBloc.mediaUrl ? this.donneesBloc.mediaUrl : this.definirCheminFichiersHote() + '/' + this.pad.id + '/' + this.donneesBloc.media
	},
	surveillerFocusVisionneuse (iframe, cible) {
		if (!iframe) return
		surveillancesFocusVisionneuse.get(iframe)?.()
		const elementActif = document.activeElement
		let elementFocus = elementActif && elementActif !== iframe && elementActif !== document.body ? elementActif : null
		let chrono
		const restaurer = () => {
			if (!iframe.isConnected) {
				arreter()
				return
			}
			if (document.activeElement !== iframe) return
			const element = elementFocus && elementFocus.isConnected ? elementFocus : document.querySelector(cible)
			element?.focus()
		}
		const gererPerteFocus = () => {
			setTimeout(restaurer, 0)
		}
		const memoriserElementFocus = (evenement) => {
			if (evenement.target !== iframe) elementFocus = evenement.target
		}
		const arreter = () => {
			clearTimeout(chrono)
			window.removeEventListener('blur', gererPerteFocus)
			document.removeEventListener('focusin', memoriserElementFocus, true)
			document.removeEventListener('keydown', arreter, true)
			document.removeEventListener('pointerdown', arreter, true)
			surveillancesFocusVisionneuse.delete(iframe)
		}
		window.addEventListener('blur', gererPerteFocus)
		document.addEventListener('focusin', memoriserElementFocus, true)
		document.addEventListener('keydown', arreter, true)
		document.addEventListener('pointerdown', arreter, true)
		chrono = setTimeout(arreter, 3000)
		surveillancesFocusVisionneuse.set(iframe, arreter)
		restaurer()
	},
	definirLienModaleVisionneuse () {
		if (!this.verifierFichierTemporaire(this.media) && this.lienFichierVisionneuse !== '') return this.lienFichierVisionneuse
		return this.definirLienFichierHote(this.pad.id, this.media)
	}
}
