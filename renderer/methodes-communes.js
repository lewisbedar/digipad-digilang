import axios from 'axios'

export function activerInput (id) {
	document.querySelector('#' + id)?.click()
}

export function allerAuContenu () {
	document.querySelector('#contenu')?.focus()
}

export function annoncer (texte) {
	clearTimeout(this.chronoAnnonce)
	this.annonce = ''
	this.chronoAnnonce = setTimeout(() => {
		this.annonce = texte
	}, 150)
}

export function basculerMotDePasseVisible (champ) {
	this.motsDePasseVisibles[champ] = !this.motsDePasseVisibles[champ]
}

export function definirCheminFichiers () {
	if (this.stockage === 's3' && this.lienPublicS3 && this.lienPublicS3 !== '') {
		return this.lienPublicS3
	} else {
		return '/fichiers'
	}
}

export function definirElementPrecedent (element) {
	this.elementPrecedent = element
}

export function fermerMessage () {
	this.message = ''
	this.gererFocus()
}

export function gererDrag (event) {
	event.preventDefault()
	event.stopPropagation()
}

export function gererFocus () {
	this.$nextTick(() => {
		if (this.elementPrecedent) {
			this.elementPrecedent.focus()
			this.elementPrecedent = null
		}
	})
}

export function modifierLangue (langue) {
	if (this.langue !== langue) {
		this.chargement = true
		axios.post(this.hote + '/api/modifier-langue', {
			identifiant: this.identifiant,
			langue: langue
		}).then(() => {
			this.chargement = false
			this.$i18n.locale = langue
			document.getElementsByTagName('html')[0].setAttribute('lang', langue)
			this.langue = langue
			this.notification = this.$t('langueModifiee')
			localStorage.setItem('digipad_lang', langue)
		}).catch((err) => {
			this.chargement = false
			if (err.response?.data === 'non_autorise') {
				this.message = this.$t('actionNonAutorisee')
			} else {
				this.message = this.definirMessageErreur(err)
			}
		})
	}
}

export function piegerFocus (event, conteneur) {
	if (!conteneur) return
	const verifierElementVisible = el => el.offsetWidth || el.offsetHeight || el.getClientRects().length
	const elementsFocalisables = Array.from(conteneur.querySelectorAll('a[href], button, textarea, input, select, [tabindex]:not([tabindex="-1"])')).filter(el => !el.disabled && el.tabIndex >= 0 && verifierElementVisible(el))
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
}
