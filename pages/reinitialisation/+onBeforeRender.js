export { onBeforeRender }

function onBeforeRender (pageContext) {
	const urlOriginal = pageContext.urlOriginal
	const params = pageContext.params
	const code = pageContext.routeParams.code
	const lienValide = pageContext.lienValide === true
	const hote = pageContext.hote
	const langues = pageContext.langues
	const langue = pageContext.langue
	const titre = 'Réinitialisation du mot de passe - DigiLang'
	const pageProps = { urlOriginal, params, code, lienValide, hote, langues, langue, titre }
	return {
		pageContext: {
			pageProps
		}
	}
}
