import { ToastActionCreators } from '@valenced/discord/actions'

export default plugin({
	start() {
		try {
			ToastActionCreators.open(`local-preview-${Date.now()}`, { text: 'Mystery Box Preview enabled — local-only preview.' } as any)
		} catch {}
	},
})
