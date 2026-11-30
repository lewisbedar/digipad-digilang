import axios from 'axios'
import imagesLoaded from 'imagesloaded'
import DOMPurify from 'dompurify'
import { definirCheminFichiers } from '#root/renderer/methodes-communes.js'

export default {
	definirVignette (item) {
		let vignette
		let vignetteGeneree = false
		if (item.hasOwnProperty('vignetteGeneree')) {
			vignetteGeneree = item.vignetteGeneree
		}
		if (item.hasOwnProperty('vignette') && item.vignette !== '' && typeof item.vignette === 'string' && (item.vignette.substring(0, 5) === '/img/' || (this.verifierURL(item.vignette) === true && !this.verifierLienPublicS3(item.vignette)))) {
			vignette = item.vignette
		} else if (item.hasOwnProperty('vignette') && item.vignette !== '' && typeof item.vignette === 'string') {
			vignette = item.vignetteUrl || (this.definirCheminFichiers() + '/' + this.pad.id + '/' + this.definirNomLienFichier(item.vignette))
		} else if (vignetteGeneree === true && this.modale === 'bloc') {
			vignette = item.fichier.replace(/\.[^/.]+$/, '') + '.jpg'
		} else if (vignetteGeneree === true) {
			vignette = this.definirLienVignette(this.pad.id, item.fichier.replace(/\.[^/.]+$/, '') + '.jpg')
		} else {
			switch (item.type) {
			case 'audio':
			case 'enregistrement':
				vignette = '/img/audio.png'
				break
			case 'video':
				vignette = '/img/video.png'
				break
			case 'pdf':
				vignette = '/img/pdf.png'
				break
			case 'document':
				vignette = '/img/document.png'
				break
			case 'office':
				vignette = '/img/office.png'
				break
			case 'lien':
				vignette = '/img/lien.png'
				break
			case 'embed': {
				const media = item.media || ''
				if (item.source === 'h5p') {
					vignette = '/img/h5p.png'
				} else if (item.source === 'digiview') {
					vignette = '/img/digiview.png'
				} else if (item.source === 'youtube') {
					vignette = '/img/youtube.png'
				} else if (item.source === 'vimeo') {
					vignette = '/img/vimeo.png'
				} else if (item.source === 'dailymotion') {
					vignette = '/img/dailymotion.png'
				} else if (item.source === 'slideshare') {
					vignette = '/img/slideshare.png'
				} else if (item.source === 'flickr') {
					vignette = '/img/flickr.png'
				} else if (item.source === 'soundcloud') {
					vignette = '/img/soundcloud.png'
				} else if (item.source === 'twitter') {
					vignette = '/img/twitter.png'
				} else if (item.source === 'etherpad') {
					vignette = '/img/etherpad.png'
				} else if (media.includes('facebook.com')) {
					vignette = '/img/facebook.png'
				} else if (media.includes('vocaroo.com') || media.includes('voca.ro')) {
					vignette = '/img/vocaroo.png'
				} else if (media.includes('drive.google.com')) {
					vignette = '/img/google-drive.png'
				} else if (media.includes('docs.google.com/document')) {
					vignette = '/img/google-docs.png'
				} else if (media.includes('docs.google.com/presentation')) {
					vignette = '/img/google-slides.png'
				} else if (media.includes('docs.google.com/spreadsheets')) {
					vignette = '/img/google-sheets.png'
				} else if (media.includes('docs.google.com/forms')) {
					vignette = '/img/google-forms.png'
				} else if (media.includes('docs.google.com/drawings')) {
					vignette = '/img/google-drawings.png'
				} else if (media.includes('google.com/maps')) {
					vignette = '/img/google-maps.png'
				} else if (media.includes('wikipedia.org')) {
					vignette = '/img/wikipedia.png'
				} else if (media.includes('quizlet.com')) {
					vignette = '/img/quizlet.png'
				} else if (media.includes('genial.ly')) {
					vignette = '/img/genially.png'
				} else if (media.includes('ladigitale.dev')) {
					vignette = '/img/ladigitale.png'
				} else if (media.includes('framapad.org')) {
					vignette = '/img/framapad.png'
				} else {
					vignette = '/img/code.png'
				}
				break
			}
			default:
				vignette = '/img/telechargement.png'
				break
			}
		}
		return vignette
	},
	async recupererVignettePeertube (lien) {
		const url = new URL(lien)
		const domaine = url.hostname
		let id = null
		let rechercheId = lien.match(/\/w\/([a-zA-Z0-9\-_]+)/)
		if (!rechercheId) {
			rechercheId = lien.match(/\/videos\/watch\/([a-zA-Z0-9\-_]+)/)
			if (!rechercheId) {
				rechercheId = lien.match(/\/videos\/embed\/([a-zA-Z0-9\-_]+)/)
				if (rechercheId) {
					id = rechercheId[1]
				}
			} else {
				id = rechercheId[1]
			}
		} else {
			id = rechercheId[1]
		}
		if (id !== null) {
			const lienApi = 'https://' + domaine + '/api/v1/videos/' + id
			const reponse = await fetch(lienApi)
			if (reponse.ok) {
				const donnees = await reponse.json()
				const vignette = donnees.thumbnailPath
				if (!vignette) {
					return '/img/video.png'
				} else {
					return 'https://' + domaine + vignette
				}
			} else {
				return '/img/video.png'
			}
		} else {
			return '/img/video.png'
		}
	},
	definirIconeMedia (item) {
		let icone
		switch (item.type) {
		case 'image':
		case 'lien-image':
			icone = 'image'
			break
		case 'audio':
			icone = 'volume_up'
			break
		case 'video':
			icone = 'movie'
			break
		case 'pdf':
		case 'document':
		case 'office':
			icone = 'description'
			break
		case 'lien':
			icone = 'link'
			break
		case 'embed': {
			const media = item.media || ''
			if (item.source === 'youtube' || item.source === 'vimeo' || item.source === 'dailymotion' || item.source === 'digiview') {
				icone = 'movie'
			} else if (item.source === 'slideshare' || media.includes('wikipedia.org') || media.includes('drive.google.com') || media.includes('docs.google.com')) {
				icone = 'description'
			} else if (item.source === 'flickr') {
				icone = 'image'
			} else if (item.source === 'soundcloud' || media.includes('vocaroo.com') || media.includes('voca.ro')) {
				icone = 'volume_up'
			} else if (media.includes('google.com/maps')) {
				icone = 'place'
			} else if (item.source === 'etherpad' || media.includes('framapad.org')) {
				icone = 'group_work'
			} else {
				icone = 'web'
			}
			break
		}
		default:
			icone = 'save_alt'
			break
		}
		return icone
	},
	definirDescription (item) {
		if (item.hasOwnProperty('modifie')) {
			return this.$t('creeeLe') + ' ' + this.$formaterDate(item.date, this.langue) + ' ' + this.$t('par') + ' ' + this.definirNom(item) + '. ' + this.$t('modifieeLe') + ' ' + this.$formaterDate(item.modifie, this.langue) + '.'
		} else {
			return this.$t('creeeLe') + ' ' + this.$formaterDate(item.date, this.langue) + ' ' + this.$t('par') + ' ' + this.definirNom(item) + '.'
		}
	},
	definirNomLienFichier (fichier) {
		if (!fichier) return ''
		return fichier.split('\\').pop().split('/').pop()
	},
	definirTexteAlternatif (item) {
		if (item && typeof item.alt === 'string') {
			return item.alt
		}
		return ''
	},
	modifierCouleurTexte (event) {
		pell.exec('foreColor', event.target.value)
	},
	initialiserChampCouleur (editeur, id) {
		const icone = editeur?.querySelector('.couleur-texte') ?? null
		if (icone === null) {
			return
		}
		const bouton = icone.closest('button')
		if (bouton === null) {
			return
		}
		let champ = document.querySelector('#' + id)
		if (champ === null) {
			champ = document.createElement('input')
			champ.type = 'color'
			champ.id = id
			champ.tabIndex = -1
			champ.setAttribute('aria-hidden', 'true')
			champ.style.cssText = 'position: absolute; left: 0; top: 0; width: 100%; height: 100%; padding: 0; margin: 0; border: 0; opacity: 0; pointer-events: none;'
			champ.addEventListener('input', this.modifierCouleurTexte)
			champ.addEventListener('change', this.modifierCouleurTexte)
		}
		champ.boutonCouleur = bouton
		if (getComputedStyle(bouton.parentNode).position === 'static') {
			bouton.parentNode.style.position = 'relative'
		}
		bouton.parentNode.prepend(champ)
	},
	ouvrirSelecteurCouleur (champ) {
		if (!champ) {
			return
		}
		const bouton = champ.boutonCouleur
		if (bouton) {
			champ.style.left = bouton.offsetLeft + 'px'
			champ.style.top = bouton.offsetTop + 'px'
			champ.style.width = bouton.offsetWidth + 'px'
			champ.style.height = bouton.offsetHeight + 'px'
		}
		try {
			if (typeof champ.showPicker === 'function') {
				champ.showPicker()
			} else {
				champ.click()
			}
		} catch {
			champ.click()
		}
	},
	async ajouterFichier (champ) {
		const fichiersAutorises = this.fichiersAutorises.split(',').map((e) => { return e.trim().substring(1) })
		if (champ.files && champ.files[0]) {
			const extension = champ.files[0].name.substring(champ.files[0].name.lastIndexOf('.') + 1).toLowerCase()
			if (fichiersAutorises.includes(extension) && champ.files[0].size <= (this.limite * 1024 * 1024)) {
				const fichier = champ.files[0]
				const formulaire = new FormData()
				formulaire.append('pad', this.pad.id)
				formulaire.append('fichier', fichier)
				let jeton
				try {
					jeton = await this.recupererJetonTeleversement('fichier', this.pad.id)
				} catch (err) {
					if (champ instanceof HTMLInputElement) { champ.value = '' }
					this.progressionFichier = 0
					this.message = this.definirMessageErreur(err)
					return
				}
				axios.post(this.hoteTeleversement + '/api/televerser-fichier', formulaire, {
					headers: { 'x-jeton-televersement': jeton },
					onUploadProgress: (progression) => {
						const pourcentage = parseInt(Math.round((progression.loaded * 100) / progression.total))
						this.progressionFichier = pourcentage
					}
				}).then((reponse) => {
					const donnees = reponse.data
					this.chargementMedia = true
					this.media = donnees.fichier
					this.type = donnees.mimetype.split('/')[0]
					donnees.type = this.type
					const vignette = this.definirVignette(donnees)
					if (this.type !== 'image') {
						this.vignette = vignette
						this.vignetteDefaut = vignette
					}
					switch (this.type) {
					case 'image':
						this.$nextTick(() => {
							imagesLoaded('#media', () => {
								this.chargementMedia = false
							})
						})
						break
					case 'video':
						this.$nextTick(() => {
							const video = document.querySelector('#video')
							video.addEventListener('loadedmetadata', () => {
								imagesLoaded('#vignette', () => {
									this.chargementMedia = false
								})
							})
							video.addEventListener('error', () => {
								this.chargementMedia = false
							})
						})
						break
					case 'audio':
						this.$nextTick(() => {
							const audio = document.querySelector('#audio')
							audio.addEventListener('loadedmetadata', () => {
								imagesLoaded('#vignette', () => {
									this.chargementMedia = false
								})
							})
							audio.addEventListener('error', () => {
								this.chargementMedia = false
							})
						})
						break
					case 'pdf':
					case 'document':
					case 'office':
						this.$nextTick(() => {
							if (this.visionneuse !== '') {
								const iframe = document.querySelector('#document')
								iframe.addEventListener('load', () => {
									imagesLoaded('#vignette', () => {
										this.chargementMedia = false
									})
								})
							} else {
								imagesLoaded('#vignette', () => {
									this.chargementMedia = false
								})
							}
						})
						break
					default:
						this.chargementMedia = false
					}
					this.progressionFichier = 0
					if (champ instanceof HTMLInputElement) { champ.value = '' }
				}).catch((err) => {
					if (champ instanceof HTMLInputElement) { champ.value = '' }
					this.progressionFichier = 0
					if (err.response?.data === 'non_connecte') {
						window.location.replace('/')
					} else if (err.response?.data === 'erreur_televersement') {
						this.message = this.$t('erreurTeleversementFichier')
					} else if (err.response?.data === 'erreur_espace_disque') {
						this.message = this.$t('erreurEspaceDisque')
					} else if (err.response?.data === 'fichier_trop_volumineux') {
						this.message = this.$t('tailleMaximale', { taille: this.limite })
					} else if (err.response?.data === 'format_fichier_non_autorise') {
						this.message = this.$t('formatFichierPasAccepte')
					} else {
						this.message = this.definirMessageErreur(err)
					}
				})
			} else {
				if (!fichiersAutorises.includes(extension)) {
					this.message = this.$t('formatFichierPasAccepte')
				} else if (champ.files[0].size > (this.limite * 1024 * 1024)) {
					this.message = this.$t('tailleMaximale', { taille: this.limite })
				}
				if (champ instanceof HTMLInputElement) { champ.value = '' }
			}
		} else if (champ instanceof HTMLInputElement) {
			champ.value = ''
		}
	},
	definirNomFichier (fichier) {
		return fichier.substring(0, fichier.lastIndexOf('.'))
	},
	supprimerFichier () {
		if (this.verifierURL(this.media) && this.media.includes(this.etherpad)) {
			const etherpadId = this.media.replace(this.etherpad + '/p/', '')
			axios.post(this.hote + '/api/supprimer-etherpad', { padID: etherpadId, pad: this.pad.id, token: this.pad.token })
		}
		this.media = ''
		this.alt = ''
		this.lien = ''
		this.type = ''
		this.vignette = ''
		this.vignetteDefaut = ''
		this.resultats = {}
	},
	async ajouterAudio () {
		if (this.mode === 'edition' && this.texte === undefined) {
			this.recupererBloc(this.bloc)
			return
		}
		this.transcodage = true
		let blob
		try {
			blob = await this.convertirBlobEnMp3()
		} catch {
			this.transcodage = false
			this.progressionEnregistrement = false
			this.message = this.$t('erreurTranscodage')
			return
		}
		const formulaire = new FormData()
		formulaire.append('pad', this.pad.id)
		formulaire.append('fichier', blob, 'enregistrement.mp3')
		let jeton
		try {
			jeton = await this.recupererJetonTeleversement('audio', this.pad.id)
		} catch (err) {
			this.transcodage = false
			this.progressionEnregistrement = false
			this.message = this.definirMessageErreur(err)
			return
		}
		axios.post(this.hoteTeleversement + '/api/televerser-audio', formulaire, {
			headers: { 'x-jeton-televersement': jeton },
			onUploadProgress: () => {
				this.progressionEnregistrement = true
			}
		}).then((reponse) => {
			const donnees = reponse.data
			this.modale = ''
			const iframe = DOMPurify.sanitize(this.iframe, { ADD_TAGS: ['iframe'], ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder'] })
			if (this.mode === 'creation') {
				this.$socket.emit('ajouterbloc', this.bloc, this.pad.id, this.pad.token, this.titre, this.formaterHTML(this.texte), donnees, iframe, 'audio', this.source, this.vignette, this.couleur, this.colonne, this.visibilite, this.identifiant, this.nom, this.alt, this.etiquettes)
			} else {
				this.$socket.emit('modifierbloc', this.bloc, this.pad.id, this.pad.token, this.titre, this.formaterHTML(this.texte), donnees, iframe, 'audio', this.source, this.vignette, this.couleur, this.visibilite, this.identifiant, this.nom, this.alt, this.etiquettes)
			}
			this.progressionEnregistrement = false
		}).catch((err) => {
			this.transcodage = false
			this.progressionEnregistrement = false
			if (err.response?.data === 'non_connecte') {
				window.location.replace('/')
			} else if (err.response?.data === 'erreur_televersement') {
				this.message = this.$t('erreurTeleversementFichier')
			} else if (err.response?.data === 'erreur_espace_disque') {
				this.message = this.$t('erreurEspaceDisque')
			} else if (err.response?.data === 'fichier_trop_volumineux') {
				this.message = this.$t('tailleMaximale', { taille: this.limite })
			} else if (err.response?.data === 'non_autorise') {
				this.message = this.$t('actionNonAutorisee')
			} else {
				this.message = this.definirMessageErreur(err)
			}
		})
	},
	async convertirBlobEnMp3 () {
		const audioContext = new AudioContext()
		try {
			const arrayBuffer = await new Promise((resolve, reject) => {
				const fileReader = new FileReader()
				fileReader.onerror = () => reject(new Error('erreur_lecture_fichier'))
				fileReader.onloadend = () => resolve(fileReader.result)
				fileReader.readAsArrayBuffer(this.blob)
			})
			const audioBuffer = await audioContext.decodeAudioData(arrayBuffer)
			return this.transcoder(audioBuffer)
		} finally {
			audioContext.close()
		}
	},
	async ouvrirActivitesDigilang () {
		this.panneauActivites = true
		this.rechercheActivite = ''
		await this.chargerActivitesDigilang()
	},
	fermerActivitesDigilang () {
		this.panneauActivites = false
		this.erreurActivites = ''
	},
	async chargerActivitesDigilang () {
		this.chargementActivites = true
		this.erreurActivites = ''
		try {
			const reponse = await axios.get(this.digilang + '/api/mur/activites', { withCredentials: true })
			this.activitesDigilang = Array.isArray(reponse.data.activities) ? reponse.data.activities : []
		} catch (erreur) {
			this.activitesDigilang = []
			this.erreurActivites = (erreur.response && erreur.response.status === 401) ? 'connexion' : 'indisponible'
		}
		this.chargementActivites = false
	},
	insererActiviteDigilang (activite) {
		// Même résultat qu'un lien intégré : la page élève de l'activité s'affiche dans la capsule (sans interroger noembed.com).
		const adresse = this.digilang + '/s/' + encodeURIComponent(activite.url.split('/s/').pop())
		this.lien = adresse
		this.iframe = adresse
		this.$nextTick(() => {
			this.media = adresse
			this.source = 'digilang'
			this.type = 'embed'
			this.vignette = '/img/digilang.png'
			this.vignetteDefaut = '/img/digilang.png'
			if (this.titre.trim() === '') {
				this.titre = activite.title.substring(0, 96)
			}
			this.panneauActivites = false
		})
	},
	async ajouterLien () {
		if (this.lien !== '') {
			const regexIframe = /<iframe(.+)<\/iframe>/
			if (regexIframe.test(this.lien)) {
				const regexDigiview = /\/digiview\/inc\/video(.*?)vignette=([^&"]*)/
				const matchDigiview = this.lien.match(regexDigiview)
				if (matchDigiview) {
					try {
						const vignette = decodeURIComponent(matchDigiview[2])
						this.vignette = vignette
						this.vignetteDefaut = vignette
					} catch {}
				}
				const matchIframe = this.lien.match(/<iframe [^>]*src="[^"]*"[^>]*>/g)
				if (matchIframe) {
					this.lien = matchIframe.map(x => x.replace(/.*src="([^"]*)".*/, '$1'))[0]
				}
			}
			if (this.verifierURL(this.lien) && !this.lien.match(/\.(jpeg|jpg|gif|png)$/) && await this.verifierInstancePeertube(this.lien)) {
				const vignette = await this.recupererVignettePeertube(this.lien)
				this.iframe = this.lien
				this.$nextTick(() => {
					this.media = this.lien
					this.source = 'peertube'
					this.type = 'embed'
					this.vignette = vignette
					this.vignetteDefaut = vignette
					this.chargementLien = false
				})
			} else if (this.verifierURL(this.lien) && !this.lien.match(/\.(jpeg|jpg|gif|png)$/)) {
				this.chargementLien = true
				axios.get('https://noembed.com/embed?url=' + encodeURIComponent(this.lien)).then(async (reponse) => {
					let donnees = reponse.data
					if (donnees.hasOwnProperty('error')) {
						this.iframe = this.lien
						this.$nextTick(async () => {
							this.media = this.lien
							this.source = 'web'
							if (this.lien.includes('ladigitale.dev/digiquiz/')) {
								this.source = 'h5p'
							} else if (this.lien.includes('ladigitale.dev/digiview/')) {
								this.source = 'digiview'
							}
							this.type = 'embed'
							donnees = {}
							donnees.media = this.media
							donnees.source = this.source
							donnees.type = this.type
							if (this.source === 'web' && !this.media.includes('facebook.com') && !this.media.includes('vocaroo.com') && !this.media.includes('drive.google.com') && !this.media.includes('docs.google.com') && !this.media.includes('google.com/maps') && !this.media.includes('wikipedia.org') && !this.media.includes('genial.ly') && !this.media.includes('ladigitale.dev/digitools/') && !this.media.includes('framapad.org')) {
								this.chargementLien = false
								this.chargementVignette = true
								const url = new URL(this.lien)
								const domaine = url.hostname
								const protocole = url.protocol
								const utiliserVignetteParDefaut = () => {
									this.vignette = this.definirVignette(donnees)
									this.vignetteDefaut = this.definirVignette(donnees)
									this.chargementVignette = false
								}
								let jeton
								try {
									jeton = await this.recupererJetonTeleversement('icone')
								} catch {
									return utiliserVignetteParDefaut()
								}
								axios.post(this.hoteTeleversement + '/api/recuperer-icone', {
									domaine: domaine,
									protocole: protocole
								}, {
									headers: { 'x-jeton-televersement': jeton }
								}).then(async (reponse) => {
									this.chargementVignette = false
									if (reponse.data === '') {
										const favicon = await this.verifierIcone(protocole + '//' + domaine + '/favicon.ico')
										if (favicon === true) {
											this.vignette = protocole + '//' + domaine + '/favicon.ico'
											this.vignetteDefaut = protocole + '//' + domaine + '/favicon.ico'
										} else {
											this.vignette = this.definirVignette(donnees)
											this.vignetteDefaut = this.definirVignette(donnees)
										}
									} else if (reponse.data !== '' && typeof reponse.data === 'string') {
										const favicon = await this.verifierIcone(reponse.data)
										if (favicon === true) {
											this.vignette = reponse.data
											this.vignetteDefaut = reponse.data
										} else {
											this.vignette = this.definirVignette(donnees)
											this.vignetteDefaut = this.definirVignette(donnees)
										}
									}
								}).catch(() => {
									utiliserVignetteParDefaut()
								})
							} else if (this.vignette === '' && this.vignetteDefaut === '') {
								this.vignette = this.definirVignette(donnees)
								this.vignetteDefaut = this.definirVignette(donnees)
								this.chargementLien = false
							}
						})
					} else {
						if (donnees.provider_name.toLowerCase() === 'learningapps.org') {
							donnees.html = donnees.html.replace('http://LearningApps.org', 'https://learningapps.org')
						}
						if (regexIframe.test(donnees.html)) {
							this.iframe = donnees.html.match(/<iframe [^>]*src="[^"]*"[^>]*>/g).map(x => x.replace(/.*src="([^"]*)".*/, '$1'))[0]
						} else {
							this.iframe = donnees.html
						}
						this.media = this.lien
						this.source = donnees.provider_name.toLowerCase()
						this.type = 'embed'
						if (donnees.thumbnail_url && donnees.thumbnail_url !== '') {
							this.vignette = donnees.thumbnail_url
							this.vignetteDefaut = donnees.thumbnail_url
						} else {
							donnees.media = this.media
							donnees.source = this.source
							donnees.type = this.type
							if (this.vignette === '' && this.vignetteDefaut === '') {
								this.vignette = this.definirVignette(donnees)
								this.vignetteDefaut = this.definirVignette(donnees)
							}
						}
						this.chargementLien = false
					}
				}).catch(() => {
					this.chargementLien = false
					this.lien = ''
					this.message = this.$t('erreurRecuperationContenu')
				})
			} else if (this.verifierURL(this.lien) && this.lien.match(/\.(jpeg|jpg|gif|png)$/)) {
				this.chargementMedia = true
				this.media = this.lien
				this.type = 'lien-image'
				this.$nextTick(() => {
					imagesLoaded('#media', () => {
						this.chargementMedia = false
					})
				})
			} else {
				this.rechercherImage(1)
			}
		}
	},
	async verifierInstancePeertube (url) {
		if (url.match(/\/videos\/watch\/([a-zA-Z0-9\-_]+)/) || url.match(/\/videos\/embed\/([a-zA-Z0-9\-_]+)/) || (url.match(/\/w\/([a-zA-Z0-9\-_]+)/) && !url.includes('digiwall.app'))) {
			const { origin } = new URL(url)
			try {
				const res = await fetch(origin + '/api/v1/config')
				const data = await res.json()
				return !!(data?.instance && data?.serverVersion && data?.serverCommit !== undefined)
			} catch {
				return false
			}
		} else {
			return false
		}
	},
	verifierIcone (lien) {
		return new Promise((resolve) => {
			const img = new Image()
			img.src = lien
			img.onload = () => resolve(true)
			img.onerror = () => resolve(false)
		})
	},
	rechercherImage (page) {
		if (this.lien !== '') {
			this.chargementLien = true
			const requete = encodeURIComponent(this.lien.trim())
			if (page === 1) {
				this.page = page
			}
			axios.get('https://pixabay.com/api/?key=' + this.pixabayApi + '&q=' + requete + '&image_type=photo&lang=' + this.langue + '&orientation=horizontal&safesearch=true&per_page=16&page=' + page).then((reponse) => {
				this.chargementLien = false
				const donnees = reponse.data
				if (donnees && donnees.total > 0) {
					this.resultats = donnees
					this.$nextTick(() => {
						new flexImages({ selector: '#resultats', rowHeight: 60 })
					})
				}
			}).catch(() => {
				this.chargementLien = false
				this.lien = ''
				this.message = this.$t('erreurRecuperationContenu')
			})
		}
	},
	modifierPage (type) {
		if (type === 'suivante' && this.page < (this.resultats.total / 16)) {
			this.page++
		} else if (type === 'precedente' && this.page > 1) {
			this.page--
		}
	},
	selectionnerImage (image) {
		this.chargementMedia = true
		this.media = image
		this.type = 'lien-image'
		this.$nextTick(() => {
			imagesLoaded('#media', () => {
				this.chargementMedia = false
			})
		})
	},
	verifierURL (lien) {
		let url
		try {
			url = new URL(lien)
		} catch {
			return false
		}
		return url.protocol === 'http:' || url.protocol === 'https:'
	},
	convertirEnLien () {
		this.iframe = ''
		this.media = this.lien
		this.source = 'web'
		this.type = 'lien'
		if (this.vignette === '' || this.vignette === '/img/code.png') {
			this.vignette = '/img/lien.png'
		}
	},
	supprimerLien () {
		this.panneauActivites = false
		if (this.iframe.includes(this.etherpad)) {
			const etherpadId = this.iframe.replace(this.etherpad + '/p/', '')
			axios.post(this.hote + '/api/supprimer-etherpad', { padID: etherpadId, pad: this.pad.id, token: this.pad.token })
		}
		this.media = ''
		this.alt = ''
		this.lien = ''
		this.iframe = ''
		this.type = ''
		this.source = ''
		this.vignette = ''
		this.vignetteDefaut = ''
		this.resultats = {}
		this.chargementVignette = false
	},
	async ajouterDocument () {
		this.chargementLien = true
		const lien = this.etherpad + '/p/pad-' + this.pad.id + '-' + Math.random().toString(16).slice(2)
		try {
			await axios.post(this.hote + '/api/creer-etherpad', { padID: lien.replace(this.etherpad + '/p/', ''), pad: this.pad.id, token: this.pad.token })
		} catch (err) {
			this.chargementLien = false
			this.message = this.definirMessageErreur(err)
			return
		}
		this.lien = lien
		this.iframe = this.lien
		this.$nextTick(() => {
			this.media = this.lien
			this.source = 'etherpad'
			this.type = 'embed'
			const donnees = {}
			donnees.media = this.media
			donnees.source = this.source
			donnees.type = this.type
			this.vignette = this.definirVignette(donnees)
			this.vignetteDefaut = this.definirVignette(donnees)
			this.chargementLien = false
		})
	},
	async ajouterVignette () {
		const champ = document.querySelector('#televerser-vignette')
		const formats = ['jpg', 'jpeg', 'png', 'gif']
		if (champ.files && champ.files[0]) {
			const extension = champ.files[0].name.substring(champ.files[0].name.lastIndexOf('.') + 1).toLowerCase()
			if (formats.includes(extension) && champ.files[0].size <= 3072000) {
				const fichier = champ.files[0]
				const formulaire = new FormData()
				formulaire.append('pad', this.pad.id)
				formulaire.append('fichier', fichier)
				let jeton
				try {
					jeton = await this.recupererJetonTeleversement('vignette', this.pad.id)
				} catch (err) {
					this.message = this.definirMessageErreur(err)
					return
				}
				axios.post(this.hoteTeleversement + '/api/televerser-vignette', formulaire, {
					headers: { 'x-jeton-televersement': jeton },
					onUploadProgress: (progression) => {
						const pourcentage = parseInt(Math.round((progression.loaded * 100) / progression.total))
						this.progressionVignette = pourcentage
					}
				}).then((reponse) => {
					const donnees = reponse.data
					if (typeof donnees === 'string') {
						this.vignette = donnees
						this.$nextTick(() => {
							imagesLoaded('#vignette', () => {
								this.progressionVignette = 0
								this.$nextTick(() => {
									const modaleBloc = document.querySelector('#bloc')
									modaleBloc.scrollTop = modaleBloc.scrollHeight
								})
							})
						})
					}
					champ.value = ''
				}).catch((err) => {
					champ.value = ''
					this.progressionVignette = 0
					if (err.response?.data === 'non_connecte') {
						window.location.replace('/')
					} else if (err.response?.data === 'erreur_televersement') {
						this.message = this.$t('erreurTeleversementVignette')
					} else if (err.response?.data === 'erreur_espace_disque') {
						this.message = this.$t('erreurEspaceDisque')
					} else if (err.response?.data === 'fichier_trop_volumineux') {
						this.message = this.$t('tailleMaximale', { taille: 3 })
					} else {
						this.message = this.definirMessageErreur(err)
					}
				})
			} else {
				if (!formats.includes(extension)) {
					this.message = this.$t('formatFichierPasAccepte')
				} else if (champ.files[0].size > 3072000) {
					this.message = this.$t('tailleMaximale', { taille: 3 })
				}
				champ.value = ''
			}
		} else {
			champ.value = ''
		}
	},
	remettreVignetteDefaut () {
		this.vignette = this.vignetteDefaut
	},
	definirLienFichier (id, media) {
		if (this.mode === 'creation' || (this.mode === 'edition' && this.donneesBloc.media !== media)) {
			if (this.stockage === 'fs') {
				return '/temp/' + media
			} else {
				return this.definirCheminFichiers() + '/temp/' + media
			}
		}
		if (this.donneesBloc.mediaUrl) return this.donneesBloc.mediaUrl
		return this.definirCheminFichiers() + '/' + id + '/' + media
	},
	definirLienFichierHote (id, media) {
		if (this.mode === 'creation' || (this.mode === 'edition' && this.donneesBloc.media !== media)) {
			if (this.stockage === 'fs') {
				return this.hote + '/temp/' + media
			} else {
				return this.definirCheminFichiers() + '/temp/' + media
			}
		} else if (this.mode === 'edition' && this.donneesBloc.media === media) {
			if (this.donneesBloc.mediaUrl) return this.donneesBloc.mediaUrl
			if (this.stockage === 'fs') {
				return this.hote + '/fichiers/' + id + '/' + media
			} else {
				return this.definirCheminFichiers() + '/' + id + '/' + media
			}
		}
	},
	definirLienVignette (id, vignette) {
		if (vignette.substring(0, 5) === '/img/' || (this.verifierURL(vignette) && !this.verifierLienPublicS3(vignette))) {
			return vignette
		} else if ((this.mode === 'creation') || (this.mode === 'edition' && this.definirNomLienFichier(this.donneesBloc.vignette) !== this.definirNomLienFichier(vignette))) {
			if (this.stockage === 'fs') {
				return '/temp/' + vignette
			} else {
				return this.definirCheminFichiers() + '/temp/' + vignette
			}
		}
		if (this.donneesBloc.vignetteUrl) return this.donneesBloc.vignetteUrl
		return this.definirCheminFichiers() + '/' + id + '/' + vignette
	},
	definirCheminFichiers,
	definirCheminFichiersHote () {
		if (this.stockage === 's3' && this.lienPublicS3 && this.lienPublicS3 !== '') {
			return this.lienPublicS3
		} else {
			return this.hote + '/fichiers'
		}
	},
	async recupererLienFichier (idPad, fichier, telechargement = false, bloc = '', visionneuse = false) {
		const reponse = await axios.post(this.hote + '/api/generer-lien-fichier', { pad: idPad, fichier, telechargement, bloc, visionneuse })
		return reponse.data.url
	},
	async recupererJetonTeleversement (action, pad = '') {
		const reponse = await axios.post(this.hote + '/api/generer-jeton-televersement', { action, pad })
		return reponse.data.jeton
	},
	verifierLienPublicS3 (url) {
		return typeof this.lienPublicS3 === 'string' && this.lienPublicS3 !== '' && url.startsWith(this.lienPublicS3)
	},
	verifierLienPermanent () {
		return this.stockage !== 's3' || this.pad.acces === 'public'
	},
	verifierFichierDuMur (item, champ) {
		if (champ === 'vignette') {
			const vignette = item.vignette
			if (!vignette || typeof vignette !== 'string') return false
			return !(vignette.substring(0, 5) === '/img/' || (this.verifierURL(vignette) === true && !this.verifierLienPublicS3(vignette)))
		}
		return !['embed', 'lien', 'lien-image'].includes(item.type)
	},
	async rafraichirUrlFichier (item, champ) {
		if (this.stockage !== 's3' || !item) return
		const champUrl = champ === 'vignette' ? 'vignetteUrl' : 'mediaUrl'
		const fichier = champ === 'vignette' ? this.definirNomLienFichier(item.vignette) : item.media
		if (!fichier || !this.verifierFichierDuMur(item, champ)) return
		if (this.verifierLienPermanent() && (!item[champUrl] || item[champUrl] === this.definirCheminFichiers() + '/' + this.pad.id + '/' + fichier)) return
		const cle = fichier + ':' + champ
		const maintenant = Date.now()
		let suivi = this.derniersRenouvellements[cle]
		if (suivi && maintenant - suivi.date > this.delaiOubliRenouvellements) suivi = null
		if (suivi) {
			if (maintenant - suivi.date < this.delaiEntreRenouvellements) return
			if (suivi.tentatives >= this.tentativesMaxRenouvellement) return
			suivi.date = maintenant
			suivi.tentatives++
		} else {
			this.derniersRenouvellements[cle] = { date: maintenant, tentatives: 1 }
		}
		try {
			const url = await this.recupererLienFichier(this.pad.id, fichier, false, item.bloc)
			if (url) item[champUrl] = url
		} catch {}
	},
	async rafraichirUrlFond () {
		const fond = this.pad.fond
		if (this.stockage !== 's3' || !fond || typeof fond !== 'string' || fond === '' || fond.includes('/img/') || fond.substring(0, 1) === '#') return
		try {
			this.pad.fondUrl = await this.recupererLienFichier(this.pad.id, this.definirNomLienFichier(fond))
		} catch {}
	},
	definirLienTelechargement (idPad, item) {
		if (this.stockage === 's3' && item.mediaUrl) return item.mediaUrl
		return this.definirCheminFichiers() + '/' + idPad + '/' + item.media
	},
	async rafraichirMedia (item) {
		if (this.verifierLienPermanent() || !item || !item.media) return
		if (!this.verifierFichierDuMur(item, 'media')) return
		try {
			const url = await this.recupererLienFichier(this.pad.id, item.media, false, item.bloc)
			if (url) item.mediaUrl = url
		} catch {}
	},
	async envoyerTelechargement (evenement, idPad, media, bloc) {
		evenement.preventDefault()
		try {
			window.location.href = await this.recupererLienFichier(idPad, media, true, bloc)
		} catch (err) {
			this.message = this.definirMessageErreur(err)
		}
	},
	async telechargerFichier (evenement, idPad, item) {
		if (this.verifierLienPermanent()) return
		await this.envoyerTelechargement(evenement, idPad, item.media, item.bloc)
	},
	verifierFichierTemporaire (media) {
		return this.mode === 'creation' || (this.mode === 'edition' && this.donneesBloc.media !== media)
	},
	async telechargerFichierModale (evenement, media) {
		if (this.verifierLienPermanent() || this.verifierFichierTemporaire(media)) return
		await this.envoyerTelechargement(evenement, this.pad.id, media, this.donneesBloc.bloc)
	}
}
