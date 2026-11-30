<template>
	<div id="page">
		<div id="reinitialisation">
			<span id="logo" />
			<template v-if="etat === 'formulaire'">
				<div class="modale" role="form" :aria-label="$t('reinitialiserMotDePasse')">
					<div class="en-tete">
						<h2 class="titre">{{ $t('reinitialiserMotDePasse') }}</h2>
					</div>
					<div class="conteneur">
						<div class="contenu">
							<label for="champ-nouveau-motdepasse">{{ $t('nouveauMotDePasse') }}</label>
							<div class="conteneur-motdepasse">
								<input id="champ-nouveau-motdepasse" :type="motsDePasseVisibles['champ-nouveau-motdepasse'] ? 'text' : 'password'" autocomplete="new-password" maxlength="48" v-model="nouveauMotDePasse" :disabled="chargement">
								<button type="button" class="icone" :disabled="chargement" :title="motsDePasseVisibles['champ-nouveau-motdepasse'] ? $t('masquerMotDePasse') : $t('afficherMotDePasse')" :aria-label="motsDePasseVisibles['champ-nouveau-motdepasse'] ? $t('masquerMotDePasse') : $t('afficherMotDePasse')" @click="basculerMotDePasseVisible('champ-nouveau-motdepasse')"><i class="material-icons" aria-hidden="true">{{ motsDePasseVisibles['champ-nouveau-motdepasse'] ? 'visibility_off' : 'visibility' }}</i></button>
							</div>
							<label for="champ-confirmation-motdepasse">{{ $t('confirmationNouveauMotDePasse') }}</label>
							<div class="conteneur-motdepasse">
								<input id="champ-confirmation-motdepasse" :type="motsDePasseVisibles['champ-confirmation-motdepasse'] ? 'text' : 'password'" autocomplete="new-password" maxlength="48" v-model="confirmationNouveauMotDePasse" :disabled="chargement" @keydown.enter="reinitialiserMotDePasse">
								<button type="button" class="icone" :disabled="chargement" :title="motsDePasseVisibles['champ-confirmation-motdepasse'] ? $t('masquerMotDePasse') : $t('afficherMotDePasse')" :aria-label="motsDePasseVisibles['champ-confirmation-motdepasse'] ? $t('masquerMotDePasse') : $t('afficherMotDePasse')" @click="basculerMotDePasseVisible('champ-confirmation-motdepasse')"><i class="material-icons" aria-hidden="true">{{ motsDePasseVisibles['champ-confirmation-motdepasse'] ? 'visibility_off' : 'visibility' }}</i></button>
							</div>
							<div class="actions">
								<button type="button" class="bouton" :disabled="chargement" @click="reinitialiserMotDePasse" v-if="!chargement">{{ $t('valider') }}</button>
								<div class="conteneur-chargement" v-else>
									<div class="chargement" />
								</div>
							</div>
						</div>
					</div>
				</div>
			</template>
			<template v-else>
				<h3 id="etat-reinitialisation" tabindex="-1">{{ etat === 'succes' ? $t('motDePasseReinitialise') : $t('lienReinitialisationInvalide') }}</h3>
				<h4><a :href="hote">{{ $t('retourAccueil') }}</a></h4>
			</template>
		</div>

		<Message :message="message" @fermer="fermerMessage" v-if="message !== ''" />

		<ChargementPage :chargement="chargementPage" />
	</div>
</template>

<script>
import axios from 'axios'
import ChargementPage from '#root/components/chargement-page.vue'
import Message from '#root/components/message.vue'
import { basculerMotDePasseVisible } from '#root/renderer/methodes-communes.js'

export default {
	name: 'DigipadReinitialisation',
	components: {
		ChargementPage,
		Message
	},
	data () {
		return {
			chargementPage: true,
			chargement: false,
			hote: this.$pageContext.pageProps.hote,
			langues: this.$pageContext.pageProps.langues,
			langue: this.$pageContext.pageProps.langue,
			code: this.$pageContext.pageProps.code,
			etat: this.$pageContext.pageProps.lienValide === true ? 'formulaire' : 'invalide',
			nouveauMotDePasse: '',
			confirmationNouveauMotDePasse: '',
			message: '',
			motsDePasseVisibles: {}
		}
	},
	created () {
		const params = this.$pageContext.pageProps.params
		const langueNav = navigator.language.substring(0, 2)
		const langueParam = params.lang
		if (langueParam && langueParam !== '' && this.langues.includes(langueParam) === true) {
			this.langue = langueParam
			localStorage.setItem('digipad_lang', langueParam)
		} else if (!langueParam && langueNav !== '' && this.langues.includes(langueNav) === true) {
			this.langue = langueNav
		}
		if (localStorage.getItem('digipad_lang')) {
			this.langue = localStorage.getItem('digipad_lang')
		}
		this.$i18n.locale = this.langue
		if (this.langue !== this.$pageContext.pageProps.langue) {
			this.$socket.emit('modifierlangue', this.langue)
		}
	},
	mounted () {
		document.getElementsByTagName('html')[0].setAttribute('lang', this.langue)
		this.chargementPage = false
		this.$nextTick(() => {
			document.querySelector('#champ-nouveau-motdepasse')?.focus()
		})
	},
	watch: {
		etat () {
			this.$nextTick(() => {
				document.querySelector('#etat-reinitialisation')?.focus()
			})
		}
	},
	methods: {
		basculerMotDePasseVisible,
		reinitialiserMotDePasse () {
			const nouveauMotDePasse = this.nouveauMotDePasse.trim()
			const confirmationNouveauMotDePasse = this.confirmationNouveauMotDePasse.trim()
			if (nouveauMotDePasse === '' || confirmationNouveauMotDePasse === '') {
				this.message = this.$t('remplirChamps')
				return
			}
			if (nouveauMotDePasse.length < 8) {
				this.message = this.$t('motDePasseTropCourt')
				return
			}
			if (nouveauMotDePasse !== confirmationNouveauMotDePasse) {
				this.message = this.$t('nouveauxMotsDePasseCorrespondentPas')
				return
			}
			this.chargement = true
			axios.post(this.hote + '/api/reinitialiser-mot-de-passe', {
				code: this.code,
				motdepasse: nouveauMotDePasse
			}).then(() => {
				this.chargement = false
				this.nouveauMotDePasse = ''
				this.confirmationNouveauMotDePasse = ''
				this.etat = 'succes'
			}).catch((err) => {
				this.chargement = false
				if (err.response?.data === 'lien_invalide') {
					this.etat = 'invalide'
				} else if (err.response?.data === 'motdepasse_trop_court') {
					this.message = this.$t('motDePasseTropCourt')
				} else {
					this.message = this.definirMessageErreur(err)
				}
			})
		},
		fermerMessage () {
			this.message = ''
			this.$nextTick(() => {
				document.querySelector('#champ-nouveau-motdepasse')?.focus()
			})
		}
	}
}
</script>

<style scoped>
#page {
	display: flex;
	justify-content: center;
	align-items: center;
	width: 100%;
	height: 100%;
	overflow: auto;
}

#reinitialisation {
	display: flex;
	flex-direction: column;
	align-items: center;
	width: 100%;
	padding: 2rem;
	margin-bottom: 7rem;
	text-align: center;
}

#logo {
	display: inline-block;
	width: 10rem;
	height: 10rem;
	background: #1F7A70;
	border-radius: 50%;
	margin-bottom: 3rem;
}

#reinitialisation .modale {
	text-align: left;
}

#page h3 {
	max-width: 60rem;
	font-size: 2.4rem;
	line-height: 1.4;
	text-align: center;
	margin-bottom: 2rem;
}

#page h4 {
	font-size: 2rem;
}

#page h4 a {
	text-decoration: underline;
}

@media screen and (max-width: 599px) {
	#page h3 {
		font-size: 2rem;
	}

	#page h4 {
		font-size: 1.8rem;
	}
}
</style>
